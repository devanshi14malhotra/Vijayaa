import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { badRequest, forbidden, notFound, parse } from '../lib/http.js';
import { shortCode } from '../lib/ids.js';
import { me, optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { screenContent } from '../ai/ai.service.js';
import { containsPersonalInfo } from '../services/moderation.js';
import { notify } from '../lib/realtime.js';

export const communityRouter = Router();

export const TAGS = ['Periods', 'PCOS', 'Endometriosis', 'Menopause', 'Fertility', 'Pregnancy', 'Mental Health', 'Nutrition', 'First Period', 'Supporters', 'Rural Life', 'Workplace', 'Myths', 'Wins'];

type Author = { id: string; name: string; alias: string; avatarColor: string; role: string; verified: boolean };
function displayAuthor(a: Author, anonymous: boolean, viewerId?: string) {
  const isExpert = (a.role === 'DOCTOR' || a.role === 'ASHA') && a.verified;
  return {
    name: anonymous ? a.alias : a.name,
    color: a.avatarColor,
    badge: isExpert ? (a.role === 'DOCTOR' ? 'Verified Doctor' : 'Health Worker') : a.role === 'VOLUNTEER' ? 'Volunteer' : null,
    isMe: viewerId === a.id,
    anonymous,
  };
}
const authorSelect = { id: true, name: true, alias: true, avatarColor: true, role: true, verified: true } as const;

// ─────────── Posts ───────────

communityRouter.get('/posts', optionalAuth, async (req, res) => {
  const q = parse(z.object({ tag: z.string().max(40).optional(), q: z.string().max(80).optional(), page: z.coerce.number().int().min(1).default(1), mine: z.coerce.boolean().optional() }), req.query);
  const where: Prisma.PostWhereInput = { status: 'APPROVED' };
  if (q.tag && q.tag !== 'All') where.tags = { path: '$', array_contains: q.tag };
  if (q.q) where.OR = [{ title: { contains: q.q } }, { body: { contains: q.q } }];
  if (q.mine && req.user) {
    delete where.status;
    where.authorId = req.user.id;
  }
  const take = 15;
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (q.page - 1) * take,
      take,
      include: {
        author: { select: authorSelect },
        _count: { select: { comments: { where: { status: 'APPROVED' } }, reactions: true } },
        reactions: req.user ? { where: { userId: req.user.id }, select: { kind: true } } : false,
      },
    }),
    prisma.post.count({ where }),
  ]);
  res.json({
    posts: posts.map((p) => ({
      id: p.id,
      title: p.title,
      body: p.body,
      tags: p.tags,
      status: p.status,
      createdAt: p.createdAt,
      author: displayAuthor(p.author, p.anonymous, req.user?.id),
      comments: p._count.comments,
      reactions: p._count.reactions,
      myReactions: (p.reactions ?? []).map((r) => r.kind),
    })),
    total,
    pages: Math.ceil(total / take),
    tags: TAGS,
  });
});

communityRouter.get('/posts/:id', optionalAuth, async (req, res) => {
  const p = await prisma.post.findUnique({
    where: { id: String(req.params.id) },
    include: {
      author: { select: authorSelect },
      comments: { where: { status: 'APPROVED' }, orderBy: { createdAt: 'asc' }, include: { author: { select: authorSelect } } },
      reactions: { select: { kind: true, userId: true } },
    },
  });
  if (!p || (p.status !== 'APPROVED' && p.authorId !== req.user?.id && req.user?.role !== 'ADMIN')) throw notFound('Post not found');
  const counts: Record<string, number> = {};
  for (const r of p.reactions) counts[r.kind] = (counts[r.kind] ?? 0) + 1;
  res.json({
    post: {
      id: p.id,
      title: p.title,
      body: p.body,
      tags: p.tags,
      status: p.status,
      createdAt: p.createdAt,
      author: displayAuthor(p.author, p.anonymous, req.user?.id),
      reactionCounts: counts,
      myReactions: p.reactions.filter((r) => r.userId === req.user?.id).map((r) => r.kind),
      comments: p.comments.map((c) => ({ id: c.id, body: c.body, createdAt: c.createdAt, author: displayAuthor(c.author, c.anonymous, req.user?.id) })),
    },
  });
});

const postSchema = z.object({
  title: z.string().trim().min(5).max(140),
  body: z.string().trim().min(10).max(5000),
  tags: z.array(z.string()).min(1).max(3),
  anonymous: z.boolean().default(true),
});

communityRouter.post('/posts', requireAuth, async (req, res) => {
  const b = parse(postSchema, req.body);
  if (b.anonymous && containsPersonalInfo(`${b.title} ${b.body}`)) throw badRequest('For your safety, please remove phone numbers or emails from anonymous posts.');
  const screen = await screenContent(`${b.title}\n${b.body}`);
  const post = await prisma.post.create({
    data: { ...b, tags: b.tags.filter((t) => TAGS.includes(t)), authorId: me(req).id, status: screen.flagged ? 'PENDING' : 'APPROVED', flagReason: screen.reason },
  });
  res.status(201).json({ post, moderated: screen.flagged, reason: screen.reason });
});

communityRouter.delete('/posts/:id', requireAuth, async (req, res) => {
  const p = await prisma.post.findUnique({ where: { id: String(req.params.id) } });
  if (!p) throw notFound();
  if (p.authorId !== me(req).id && me(req).role !== 'ADMIN') throw forbidden();
  await prisma.post.delete({ where: { id: p.id } });
  res.json({ ok: true });
});

communityRouter.post('/posts/:id/comments', requireAuth, async (req, res) => {
  const b = parse(z.object({ body: z.string().trim().min(2).max(2000), anonymous: z.boolean().default(true) }), req.body);
  const post = await prisma.post.findUnique({ where: { id: String(req.params.id) } });
  if (!post || post.status !== 'APPROVED') throw notFound();
  if (b.anonymous && containsPersonalInfo(b.body)) throw badRequest('For your safety, please remove phone numbers or emails from anonymous replies.');
  const screen = await screenContent(b.body);
  const comment = await prisma.comment.create({ data: { ...b, postId: post.id, authorId: me(req).id, status: screen.flagged ? 'PENDING' : 'APPROVED' } });
  if (!screen.flagged && post.authorId !== me(req).id) await notify(post.authorId, 'New reply to your post', `Someone replied to "${post.title.slice(0, 60)}"`, `/community/${post.id}`);
  res.status(201).json({ comment, moderated: screen.flagged });
});

communityRouter.post('/posts/:id/react', requireAuth, async (req, res) => {
  const { kind } = parse(z.object({ kind: z.enum(['HUG', 'SAME', 'HELPFUL']) }), req.body);
  const key = { postId_userId_kind: { postId: String(req.params.id), userId: me(req).id, kind } };
  const ex = await prisma.reaction.findUnique({ where: key });
  if (ex) await prisma.reaction.delete({ where: key });
  else await prisma.reaction.create({ data: { postId: String(req.params.id), userId: me(req).id, kind } });
  res.json({ reacted: !ex });
});

communityRouter.post('/posts/:id/report', requireAuth, async (req, res) => {
  const { reason, commentId } = parse(z.object({ reason: z.string().min(3).max(300), commentId: z.string().optional() }), req.body);
  await prisma.report.create({ data: { postId: String(req.params.id), commentId, reporterId: me(req).id, reason } });
  // Auto-hide content reported by 3+ different people until a moderator reviews it.
  const n = await prisma.report.count({ where: { postId: String(req.params.id), resolved: false, commentId: commentId ?? null } });
  if (n >= 3) {
    if (commentId) await prisma.comment.update({ where: { id: commentId }, data: { status: 'PENDING' } });
    else await prisma.post.update({ where: { id: String(req.params.id) }, data: { status: 'PENDING', flagReason: 'community reports' } });
  }
  res.json({ ok: true });
});

// ─────────── Anonymous Q&A ───────────

export const qaRouter = Router();

const CATEGORIES = ['Periods', 'PCOS', 'Sexual Health', 'Fertility', 'Pregnancy', 'Menopause', 'Mental Health', 'Hygiene', 'Nutrition', 'Other'];

qaRouter.get('/', async (req, res) => {
  const { category, q } = parse(z.object({ category: z.string().optional(), q: z.string().max(80).optional() }), req.query);
  const where: Prisma.QuestionWhereInput = { status: 'APPROVED', answers: { some: {} } };
  if (category && category !== 'All') where.category = category;
  if (q) where.body = { contains: q };
  const questions = await prisma.question.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { answers: { orderBy: { createdAt: 'asc' }, include: { expert: { select: { name: true, role: true, doctorProfile: { select: { specialization: true } } } } } } },
  });
  res.json({
    questions: questions.map((x) => ({
      id: x.publicId,
      body: x.body,
      category: x.category,
      createdAt: x.createdAt,
      answers: x.answers.map((a) => ({ id: a.id, body: a.body, createdAt: a.createdAt, expert: { name: a.expert.name, title: a.expert.doctorProfile?.specialization ?? (a.expert.role === 'ASHA' ? 'Health Worker' : 'Expert') } })),
    })),
    categories: CATEGORIES,
  });
});

qaRouter.post('/', optionalAuth, async (req, res) => {
  const b = parse(z.object({ body: z.string().trim().min(10).max(1500), category: z.enum(CATEGORIES as [string, ...string[]]), language: z.enum(['en', 'hi']).default('en') }), req.body);
  if (containsPersonalInfo(b.body)) throw badRequest('Please remove phone numbers or emails — questions are published anonymously.');
  const screen = await screenContent(b.body);
  let publicId = `Q-${shortCode(5)}`;
  while (await prisma.question.findUnique({ where: { publicId } })) publicId = `Q-${shortCode(5)}`;
  const q = await prisma.question.create({
    data: { ...b, publicId, askerId: req.user?.id ?? null, status: screen.flagged ? 'PENDING' : 'APPROVED', flagReason: screen.reason },
  });
  res.status(201).json({ id: q.publicId, status: q.status, message: 'Your question was received. A verified expert usually answers within 24–48 hours.' });
});

/** Look up an anonymous question by its private ID (guests keep the ID). */
qaRouter.get('/track/:publicId', async (req, res) => {
  const q = await prisma.question.findUnique({
    where: { publicId: String(req.params.publicId).toUpperCase() },
    include: { answers: { include: { expert: { select: { name: true, doctorProfile: { select: { specialization: true } } } } } } },
  });
  if (!q) throw notFound('No question with that ID');
  res.json({ question: { id: q.publicId, body: q.body, category: q.category, status: q.status, createdAt: q.createdAt, answers: q.answers.map((a) => ({ body: a.body, createdAt: a.createdAt, expert: { name: a.expert.name, title: a.expert.doctorProfile?.specialization ?? 'Expert' } })) } });
});

qaRouter.get('/mine', requireAuth, async (req, res) => {
  const qs = await prisma.question.findMany({ where: { askerId: me(req).id }, orderBy: { createdAt: 'desc' }, include: { answers: { include: { expert: { select: { name: true } } } } } });
  res.json({ questions: qs.map((q) => ({ id: q.publicId, body: q.body, category: q.category, status: q.status, createdAt: q.createdAt, answers: q.answers.map((a) => ({ body: a.body, expert: { name: a.expert.name } })) })) });
});

/** Expert queue: approved questions still waiting for an answer. */
qaRouter.get('/queue', requireAuth, requireRole('DOCTOR', 'ASHA'), async (_req, res) => {
  const qs = await prisma.question.findMany({ where: { status: 'APPROVED', answers: { none: {} } }, orderBy: { createdAt: 'asc' }, take: 50 });
  res.json({ questions: qs.map((q) => ({ dbId: q.id, id: q.publicId, body: q.body, category: q.category, language: q.language, createdAt: q.createdAt })) });
});

qaRouter.post('/:dbId/answers', requireAuth, requireRole('DOCTOR', 'ASHA'), async (req, res) => {
  const u = await prisma.user.findUniqueOrThrow({ where: { id: me(req).id } });
  if (!u.verified && u.role !== 'ADMIN') throw forbidden('Your expert account is awaiting verification');
  const { body } = parse(z.object({ body: z.string().trim().min(20).max(4000) }), req.body);
  const q = await prisma.question.findUnique({ where: { id: String(req.params.dbId) } });
  if (!q) throw notFound();
  const a = await prisma.answer.create({ data: { questionId: q.id, expertId: u.id, body } });
  if (q.askerId) await notify(q.askerId, 'Your question was answered', `An expert answered your question ${q.publicId}.`, '/ask?tab=mine');
  res.status(201).json({ answer: a });
});
