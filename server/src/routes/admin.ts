import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { parse } from '../lib/http.js';
import { addDays, todayDay } from '../lib/dates.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getKeyPool } from '../ai/ai.service.js';
import { notify } from '../lib/realtime.js';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole('ADMIN'));

adminRouter.get('/stats', async (_req, res) => {
  const since = addDays(todayDay(), -30);
  const [byRole, byStage, byArea, logs30, newUsers30, posts, pendingPosts, pendingQs, openReports, appts, padOpen, feedbackOpen, aiUsage] = await Promise.all([
    prisma.user.groupBy({ by: ['role'], _count: true }),
    prisma.profile.groupBy({ by: ['lifeStage'], _count: true, where: { user: { role: 'USER' } } }),
    prisma.profile.groupBy({ by: ['areaType'], _count: true, where: { user: { role: 'USER' } } }),
    prisma.dailyLog.count({ where: { createdAt: { gte: since } } }),
    prisma.user.count({ where: { createdAt: { gte: since } } }),
    prisma.post.count(),
    prisma.post.count({ where: { status: 'PENDING' } }),
    prisma.question.count({ where: { status: 'PENDING' } }),
    prisma.report.count({ where: { resolved: false } }),
    prisma.appointment.count(),
    prisma.padRequest.count({ where: { status: 'OPEN' } }),
    prisma.feedback.count({ where: { resolved: false } }),
    prisma.aiUsage.groupBy({ by: ['provider', 'ok'], _count: true, where: { createdAt: { gte: since } } }),
  ]);
  // Daily sign-ups for the last 30 days
  const users = await prisma.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } });
  const daily: Record<string, number> = {};
  for (let i = 29; i >= 0; i--) daily[addDays(todayDay(), -i).toISOString().slice(0, 10)] = 0;
  for (const u of users) {
    const k = u.createdAt.toISOString().slice(0, 10);
    if (k in daily) daily[k]++;
  }
  res.json({
    byRole: Object.fromEntries(byRole.map((r) => [r.role, r._count])),
    byStage: Object.fromEntries(byStage.map((r) => [r.lifeStage, r._count])),
    byArea: Object.fromEntries(byArea.map((r) => [r.areaType, r._count])),
    logs30,
    newUsers30,
    posts,
    pendingPosts,
    pendingQs,
    openReports,
    appts,
    padOpen,
    feedbackOpen,
    signupsDaily: Object.entries(daily).map(([date, count]) => ({ date, count })),
    aiUsage,
    aiKeys: getKeyPool().status(),
  });
});

// ─────────── Users & verification ───────────

adminRouter.get('/users', async (req, res) => {
  const q = parse(z.object({ role: z.string().optional(), unverified: z.coerce.boolean().optional(), q: z.string().max(60).optional() }), req.query);
  const where: Prisma.UserWhereInput = {};
  if (q.role && q.role !== 'ALL') where.role = q.role as Prisma.UserWhereInput['role'];
  if (q.unverified) {
    where.verified = false;
    where.role = { in: ['DOCTOR', 'ASHA'] };
  }
  if (q.q) where.OR = [{ name: { contains: q.q } }, { email: { contains: q.q } }];
  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: {
      id: true, name: true, email: true, role: true, verified: true, createdAt: true, phone: true,
      profile: { select: { lifeStage: true, areaType: true, state: true, district: true } },
      doctorProfile: { select: { specialization: true, qualifications: true, clinicName: true, city: true, experienceYrs: true } },
      ashaProfile: { select: { village: true, district: true, state: true, role: true } },
    },
  });
  res.json({ users });
});

adminRouter.patch('/users/:id', async (req, res) => {
  const b = parse(z.object({ verified: z.boolean().optional(), role: z.enum(['USER', 'DOCTOR', 'ASHA', 'VOLUNTEER', 'ADMIN']).optional() }), req.body);
  const u = await prisma.user.update({ where: { id: String(req.params.id) }, data: b });
  if (b.verified) await notify(u.id, 'Your account is verified ✅', 'You can now appear in the directory and answer community questions.', u.role === 'DOCTOR' ? '/doctor' : '/');
  res.json({ user: { id: u.id, verified: u.verified, role: u.role } });
});

// ─────────── Moderation queue ───────────

adminRouter.get('/moderation', async (_req, res) => {
  const [posts, comments, questions, reports] = await Promise.all([
    prisma.post.findMany({ where: { status: 'PENDING' }, include: { author: { select: { name: true, alias: true } } }, orderBy: { createdAt: 'asc' } }),
    prisma.comment.findMany({ where: { status: 'PENDING' }, include: { author: { select: { name: true, alias: true } }, post: { select: { id: true, title: true } } } }),
    prisma.question.findMany({ where: { status: 'PENDING' }, orderBy: { createdAt: 'asc' } }),
    prisma.report.findMany({ where: { resolved: false }, include: { post: { select: { id: true, title: true, body: true, status: true } }, reporter: { select: { alias: true } } }, orderBy: { createdAt: 'asc' } }),
  ]);
  res.json({ posts, comments, questions, reports });
});

const decision = z.object({ status: z.enum(['APPROVED', 'REJECTED']) });

adminRouter.patch('/moderation/posts/:id', async (req, res) => {
  const { status } = parse(decision, req.body);
  const p = await prisma.post.update({ where: { id: String(req.params.id) }, data: { status } });
  await prisma.report.updateMany({ where: { postId: p.id }, data: { resolved: true } });
  await notify(p.authorId, status === 'APPROVED' ? 'Your post is live' : 'Your post was not approved', status === 'APPROVED' ? `"${p.title.slice(0, 60)}" is now visible in Community.` : 'It did not meet our community guidelines.', '/community');
  res.json({ ok: true });
});

adminRouter.patch('/moderation/comments/:id', async (req, res) => {
  const { status } = parse(decision, req.body);
  await prisma.comment.update({ where: { id: String(req.params.id) }, data: { status } });
  await prisma.report.updateMany({ where: { commentId: String(req.params.id) }, data: { resolved: true } });
  res.json({ ok: true });
});

adminRouter.patch('/moderation/questions/:id', async (req, res) => {
  const { status } = parse(decision, req.body);
  await prisma.question.update({ where: { id: String(req.params.id) }, data: { status } });
  res.json({ ok: true });
});

adminRouter.patch('/moderation/reports/:id', async (_req, res) => {
  await prisma.report.update({ where: { id: String(String(_req.params.id)) }, data: { resolved: true } });
  res.json({ ok: true });
});

// ─────────── Feedback ───────────

adminRouter.get('/feedback', async (_req, res) => {
  res.json({ feedback: await prisma.feedback.findMany({ orderBy: { createdAt: 'desc' }, take: 200, include: { user: { select: { name: true, email: true } } } }) });
});

adminRouter.patch('/feedback/:id', async (req, res) => {
  await prisma.feedback.update({ where: { id: String(req.params.id) }, data: { resolved: true } });
  res.json({ ok: true });
});

// ─────────── Facilities ───────────

adminRouter.patch('/facilities/:id', async (req, res) => {
  const b = parse(z.object({ verified: z.boolean().optional(), phone: z.string().max(20).optional(), hours: z.string().max(80).optional(), freePads: z.boolean().optional() }), req.body);
  res.json({ facility: await prisma.facility.update({ where: { id: String(req.params.id) }, data: b }) });
});

adminRouter.delete('/facilities/:id', async (req, res) => {
  await prisma.facility.delete({ where: { id: String(req.params.id) } });
  res.json({ ok: true });
});

adminRouter.get('/facilities', async (_req, res) => {
  res.json({ facilities: await prisma.facility.findMany({ where: { verified: false }, orderBy: { createdAt: 'desc' } }) });
});
