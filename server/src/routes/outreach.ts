import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { badRequest, forbidden, notFound, parse } from '../lib/http.js';
import { me, optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { haversineKm } from '../services/geo.js';
import { notify } from '../lib/realtime.js';

export const outreachRouter = Router();

const EVENT_TYPES = ['PAD_DRIVE', 'SCHOOL_SESSION', 'HEALTH_CAMP', 'AWARENESS_WALK', 'WEBINAR'] as const;

// ─────────── Impact (public) ───────────

outreachRouter.get('/impact', async (_req, res) => {
  const [users, events, pads, people, requestsFulfilled, padsFromRequests, consults, answers, volunteers, articlesRead] = await Promise.all([
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.event.count({ where: { completed: true } }),
    prisma.event.aggregate({ _sum: { padsDistributed: true } }),
    prisma.event.aggregate({ _sum: { peopleReached: true } }),
    prisma.padRequest.count({ where: { status: 'FULFILLED' } }),
    prisma.padRequest.aggregate({ where: { status: 'FULFILLED' }, _sum: { quantity: true } }),
    prisma.appointment.count({ where: { status: { in: ['CONFIRMED', 'COMPLETED'] } } }),
    prisma.answer.count(),
    prisma.user.count({ where: { role: 'VOLUNTEER' } }),
    prisma.progress.count(),
  ]);
  res.json({
    members: users,
    eventsHeld: events,
    padsDistributed: (pads._sum.padsDistributed ?? 0) + (padsFromRequests._sum.quantity ?? 0) * 8, // 1 pack ≈ 8 pads
    peopleReached: people._sum.peopleReached ?? 0,
    requestsFulfilled,
    consults,
    questionsAnswered: answers,
    volunteers,
    lessonsCompleted: articlesRead,
  });
});

// ─────────── Events ───────────

outreachRouter.get('/events', optionalAuth, async (req, res) => {
  const q = parse(
    z.object({ type: z.string().optional(), state: z.string().optional(), past: z.coerce.boolean().optional(), lat: z.coerce.number().optional(), lng: z.coerce.number().optional() }),
    req.query,
  );
  const where: Prisma.EventWhereInput = q.past ? { OR: [{ completed: true }, { startsAt: { lt: new Date() } }] } : { completed: false, startsAt: { gte: new Date(Date.now() - 6 * 3600000) } };
  if (q.type && q.type !== 'ALL') where.type = q.type as (typeof EVENT_TYPES)[number];
  if (q.state) where.state = q.state;
  const events = await prisma.event.findMany({
    where,
    orderBy: { startsAt: q.past ? 'desc' : 'asc' },
    take: 100,
    include: {
      creator: { select: { name: true, role: true } },
      _count: { select: { signups: true } },
      signups: req.user ? { where: { userId: req.user.id }, select: { asRole: true } } : false,
    },
  });
  res.json({
    events: events.map(({ signups, ...e }) => ({
      ...e,
      signedUp: (signups ?? []).length > 0,
      myRole: signups?.[0]?.asRole ?? null,
      spotsLeft: Math.max(0, e.capacity - e._count.signups),
      distanceKm: q.lat !== undefined && q.lng !== undefined ? haversineKm(q.lat, q.lng, e.lat, e.lng) : null,
    })),
  });
});

outreachRouter.get('/events/:id', optionalAuth, async (req, res) => {
  const e = await prisma.event.findUnique({
    where: { id: String(req.params.id) },
    include: { creator: { select: { id: true, name: true, role: true } }, signups: { include: { user: { select: { id: true, name: true, alias: true } } } } },
  });
  if (!e) throw notFound('Event not found');
  const isOrganiser = req.user && (req.user.id === e.creatorId || req.user.role === 'ADMIN');
  res.json({
    event: {
      ...e,
      signups: isOrganiser ? e.signups.map((s) => ({ id: s.id, name: s.user.name, asRole: s.asRole })) : undefined,
      signupCount: e.signups.length,
      signedUp: !!req.user && e.signups.some((s) => s.userId === req.user!.id),
      isOrganiser,
    },
  });
});

const eventSchema = z.object({
  title: z.string().trim().min(5).max(140),
  description: z.string().trim().min(10).max(3000),
  type: z.enum(EVENT_TYPES),
  startsAt: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/)),
  endsAt: z.string().optional().nullable(),
  venue: z.string().trim().min(3).max(200),
  district: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  capacity: z.number().int().min(1).max(5000).default(30),
  padsTarget: z.number().int().min(0).max(1000000).default(0),
});

outreachRouter.post('/events', requireAuth, requireRole('VOLUNTEER', 'ASHA', 'DOCTOR'), async (req, res) => {
  const b = parse(eventSchema, req.body);
  const startsAt = new Date(b.startsAt.length === 16 ? `${b.startsAt}:00+05:30` : b.startsAt);
  if (Number.isNaN(startsAt.getTime())) throw badRequest('Invalid start time');
  const event = await prisma.event.create({
    data: { ...b, startsAt, endsAt: b.endsAt ? new Date(b.endsAt) : null, creatorId: me(req).id, signups: { create: { userId: me(req).id, asRole: 'VOLUNTEER' } } },
  });
  res.status(201).json({ event });
});

outreachRouter.post('/events/:id/signup', requireAuth, async (req, res) => {
  const { asRole } = parse(z.object({ asRole: z.enum(['VOLUNTEER', 'ATTENDEE']).default('ATTENDEE') }), req.body ?? {});
  const e = await prisma.event.findUnique({ where: { id: String(req.params.id) }, include: { _count: { select: { signups: true } } } });
  if (!e || e.completed) throw notFound('Event not found');
  const key = { eventId_userId: { eventId: e.id, userId: me(req).id } };
  const ex = await prisma.eventSignup.findUnique({ where: key });
  if (ex) {
    if (e.creatorId === me(req).id) throw badRequest('Organisers cannot leave their own event');
    await prisma.eventSignup.delete({ where: key });
    return res.json({ signedUp: false });
  }
  if (e._count.signups >= e.capacity) throw badRequest('This event is full');
  await prisma.eventSignup.create({ data: { eventId: e.id, userId: me(req).id, asRole } });
  if (e.creatorId !== me(req).id) await notify(e.creatorId, 'New sign-up', `${me(req).name} joined "${e.title}" as ${asRole.toLowerCase()}.`, `/outreach/events/${e.id}`);
  res.json({ signedUp: true });
});

/** Organiser marks the event complete with its real-world impact numbers. */
outreachRouter.post('/events/:id/complete', requireAuth, async (req, res) => {
  const b = parse(z.object({ padsDistributed: z.number().int().min(0).max(1000000), peopleReached: z.number().int().min(0).max(1000000) }), req.body);
  const e = await prisma.event.findUnique({ where: { id: String(req.params.id) } });
  if (!e) throw notFound();
  if (e.creatorId !== me(req).id && me(req).role !== 'ADMIN') throw forbidden();
  res.json({ event: await prisma.event.update({ where: { id: e.id }, data: { ...b, completed: true } }) });
});

// ─────────── Pad requests ───────────

const padSchema = z.object({
  forWhom: z.enum(['SELF', 'FAMILY', 'SCHOOL', 'VILLAGE', 'NGO']),
  quantity: z.number().int().min(1).max(2000),
  contactName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(15),
  address: z.string().trim().min(5).max(300),
  district: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  note: z.string().max(500).optional(),
});

outreachRouter.post('/pad-requests', requireAuth, async (req, res) => {
  const b = parse(padSchema, req.body);
  const open = await prisma.padRequest.count({ where: { requesterId: me(req).id, status: { in: ['OPEN', 'CLAIMED'] } } });
  if (open >= 3) throw badRequest('You already have 3 open requests. Volunteers will reach out soon.');
  const r = await prisma.padRequest.create({ data: { ...b, requesterId: me(req).id } });
  // Let volunteers & ASHAs know.
  const helpers = await prisma.user.findMany({ where: { role: { in: ['VOLUNTEER', 'ASHA'] } }, select: { id: true }, take: 200 });
  await Promise.all(helpers.map((h) => notify(h.id, 'New pad request', `${b.quantity} pack(s) needed in ${b.district}, ${b.state}.`, '/outreach?tab=requests')));
  res.status(201).json({ request: r });
});

outreachRouter.get('/pad-requests/mine', requireAuth, async (req, res) => {
  res.json({ requests: await prisma.padRequest.findMany({ where: { requesterId: me(req).id }, include: { volunteer: { select: { name: true, phone: true } } }, orderBy: { createdAt: 'desc' } }) });
});

outreachRouter.get('/pad-requests', requireAuth, requireRole('VOLUNTEER', 'ASHA'), async (req, res) => {
  const q = parse(z.object({ status: z.enum(['OPEN', 'CLAIMED', 'FULFILLED', 'ALL']).default('OPEN'), state: z.string().optional() }), req.query);
  const where: Prisma.PadRequestWhereInput = {};
  if (q.status !== 'ALL') where.status = q.status;
  if (q.state) where.state = q.state;
  if (q.status === 'CLAIMED') where.volunteerId = me(req).id;
  const requests = await prisma.padRequest.findMany({ where, orderBy: { createdAt: 'asc' }, take: 100, include: { volunteer: { select: { name: true } } } });
  // Phone & exact address only visible to the volunteer who claimed it.
  res.json({
    requests: requests.map((r) => (r.volunteerId === me(req).id || me(req).role === 'ADMIN' ? r : { ...r, phone: `${r.phone.slice(0, 2)}••••••${r.phone.slice(-2)}`, address: r.district })),
  });
});

outreachRouter.post('/pad-requests/:id/claim', requireAuth, requireRole('VOLUNTEER', 'ASHA'), async (req, res) => {
  const r = await prisma.padRequest.updateMany({ where: { id: String(req.params.id), status: 'OPEN' }, data: { status: 'CLAIMED', volunteerId: me(req).id } });
  if (!r.count) throw badRequest('This request was already claimed');
  const pr = await prisma.padRequest.findUniqueOrThrow({ where: { id: String(req.params.id) } });
  await notify(pr.requesterId, 'A volunteer is on the way', `${me(req).name} will deliver your ${pr.quantity} pack(s) of pads soon.`, '/outreach/request');
  res.json({ request: pr });
});

outreachRouter.post('/pad-requests/:id/fulfil', requireAuth, requireRole('VOLUNTEER', 'ASHA'), async (req, res) => {
  const pr = await prisma.padRequest.findUnique({ where: { id: String(req.params.id) } });
  if (!pr) throw notFound();
  if (pr.volunteerId !== me(req).id && me(req).role !== 'ADMIN') throw forbidden();
  const updated = await prisma.padRequest.update({ where: { id: pr.id }, data: { status: 'FULFILLED', fulfilledAt: new Date() } });
  await notify(pr.requesterId, 'Pads delivered 💛', 'Your pad request has been marked as delivered. Stay healthy!', '/outreach/request');
  res.json({ request: updated });
});

outreachRouter.post('/pad-requests/:id/cancel', requireAuth, async (req, res) => {
  const r = await prisma.padRequest.updateMany({ where: { id: String(req.params.id), requesterId: me(req).id, status: { in: ['OPEN', 'CLAIMED'] } }, data: { status: 'CANCELLED' } });
  if (!r.count) throw notFound();
  res.json({ ok: true });
});

// ─────────── Feedback / suggestion form ───────────

outreachRouter.post('/feedback', optionalAuth, async (req, res) => {
  const b = parse(z.object({ kind: z.enum(['SUGGESTION', 'BUG', 'CONTENT', 'PRAISE']), message: z.string().trim().min(5).max(3000), rating: z.number().int().min(1).max(5).optional() }), req.body);
  const f = await prisma.feedback.create({ data: { ...b, userId: req.user?.id ?? null } });
  res.status(201).json({ feedback: f });
});
