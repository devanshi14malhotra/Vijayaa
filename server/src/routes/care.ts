import { Router } from 'express';
import { z } from 'zod';
import crypto from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { badRequest, forbidden, notFound, parse } from '../lib/http.js';
import { me, optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { haversineKm, overpassNearby } from '../services/geo.js';
import { notify } from '../lib/realtime.js';

export const careRouter = Router();

// ─────────── Doctors ───────────

careRouter.get('/doctors', optionalAuth, async (req, res) => {
  const q = parse(
    z.object({
      specialization: z.string().optional(),
      language: z.string().optional(),
      state: z.string().optional(),
      free: z.coerce.boolean().optional(),
      teleconsult: z.coerce.boolean().optional(),
      q: z.string().max(60).optional(),
      lat: z.coerce.number().optional(),
      lng: z.coerce.number().optional(),
    }),
    req.query,
  );
  const where: Prisma.DoctorProfileWhereInput = { user: { verified: true } };
  if (q.specialization && q.specialization !== 'All') where.specialization = q.specialization;
  if (q.language) where.languages = { path: '$', array_contains: q.language };
  if (q.state) where.state = q.state;
  if (q.free) where.OR = [{ fee: 0 }, { freeForRural: true }];
  if (q.teleconsult) where.teleconsult = true;
  if (q.q) where.AND = [{ OR: [{ user: { name: { contains: q.q } } }, { clinicName: { contains: q.q } }, { city: { contains: q.q } }] }];
  const docs = await prisma.doctorProfile.findMany({
    where,
    include: {
      user: { select: { name: true, avatarColor: true } },
      slots: { where: { booked: false, startsAt: { gte: new Date() } }, orderBy: { startsAt: 'asc' }, take: 1 },
    },
  });
  let isRural = false;
  if (req.user) isRural = (await prisma.profile.findUnique({ where: { userId: req.user.id } }))?.areaType === 'RURAL';
  const out = docs.map(({ slots, ...d }) => ({
    ...d,
    nextSlot: slots[0]?.startsAt ?? null,
    effectiveFee: isRural && d.freeForRural ? 0 : d.fee,
    distanceKm: q.lat !== undefined && q.lng !== undefined && d.lat !== null && d.lng !== null ? haversineKm(q.lat, q.lng, d.lat, d.lng) : null,
  }));
  out.sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999) || b.rating - a.rating);
  res.json({ doctors: out, specializations: ['Gynaecologist', 'Endocrinologist', 'Psychologist', 'Nutritionist', 'General Physician', 'Paediatrician'] });
});

careRouter.get('/doctors/:id', optionalAuth, async (req, res) => {
  const d = await prisma.doctorProfile.findUnique({
    where: { id: String(req.params.id) },
    include: {
      user: { select: { name: true, avatarColor: true, verified: true } },
      slots: { where: { booked: false, startsAt: { gte: new Date(), lte: new Date(Date.now() + 14 * 86400000) } }, orderBy: { startsAt: 'asc' } },
    },
  });
  if (!d || !d.user.verified) throw notFound('Doctor not found');
  let effectiveFee = d.fee;
  if (req.user && d.freeForRural) {
    const p = await prisma.profile.findUnique({ where: { userId: req.user.id } });
    if (p?.areaType === 'RURAL') effectiveFee = 0;
  }
  res.json({ doctor: { ...d, effectiveFee } });
});

// ─────────── Appointments ───────────

const bookSchema = z.object({ slotId: z.string(), mode: z.enum(['VIDEO', 'IN_PERSON', 'PHONE']).default('VIDEO'), reason: z.string().trim().min(5).max(500), shareReport: z.boolean().default(false) });

careRouter.post('/appointments', requireAuth, async (req, res) => {
  const b = parse(bookSchema, req.body);
  const userId = me(req).id;
  const appt = await prisma.$transaction(async (tx) => {
    const slot = await tx.availabilitySlot.findUnique({ where: { id: b.slotId }, include: { doctor: true } });
    if (!slot || slot.startsAt < new Date()) throw badRequest('That slot is no longer available');
    const claimed = await tx.availabilitySlot.updateMany({ where: { id: slot.id, booked: false }, data: { booked: true } });
    if (!claimed.count) throw badRequest('Someone just booked that slot — please choose another');
    if (slot.doctor.userId === userId) throw badRequest('You cannot book yourself');
    const count = await tx.appointment.count();
    return tx.appointment.create({
      data: {
        code: `VJ-APT-${String(count + 1).padStart(4, '0')}`,
        patientId: userId,
        doctorId: slot.doctorId,
        slotId: slot.id,
        startsAt: slot.startsAt,
        mode: b.mode,
        reason: b.reason,
        roomName: `Vijayaa-${crypto.randomBytes(6).toString('hex')}`,
      },
      include: { doctor: { include: { user: { select: { name: true } } } } },
    });
  });
  if (b.shareReport) {
    const to = new Date();
    await prisma.reportShare.create({ data: { userId, doctorId: appt.doctorId, fromDate: new Date(to.getTime() - 90 * 86400000), toDate: to, note: `Shared with appointment ${appt.code}` } });
  }
  await ensureConversation(userId, appt.doctor.userId, 'CONSULT');
  await notify(appt.doctor.userId, 'New appointment booked', `${me(req).name} booked a ${appt.mode.toLowerCase().replace('_', '-')} consult on ${appt.startsAt.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })}.`, '/doctor');
  await notify(userId, 'Appointment confirmed', `Your consult with ${appt.doctor.user.name} is confirmed. Booking ID ${appt.code}.`, '/appointments');
  res.status(201).json({ appointment: appt });
});

careRouter.get('/appointments', requireAuth, async (req, res) => {
  const u = me(req);
  if (u.role === 'DOCTOR') {
    const doc = await prisma.doctorProfile.findUnique({ where: { userId: u.id } });
    const appts = doc
      ? await prisma.appointment.findMany({
          where: { doctorId: doc.id },
          orderBy: { startsAt: 'asc' },
          include: { patient: { select: { id: true, name: true, phone: true, profile: { select: { age: true, lifeStage: true, areaType: true, district: true, state: true } } } } },
        })
      : [];
    return res.json({ appointments: appts, asDoctor: true });
  }
  const appts = await prisma.appointment.findMany({
    where: { patientId: u.id },
    orderBy: { startsAt: 'desc' },
    include: { doctor: { include: { user: { select: { id: true, name: true, avatarColor: true } } } } },
  });
  res.json({ appointments: appts, asDoctor: false });
});

careRouter.get('/appointments/:id', requireAuth, async (req, res) => {
  const a = await prisma.appointment.findUnique({
    where: { id: String(req.params.id) },
    include: { doctor: { include: { user: { select: { id: true, name: true } } } }, patient: { select: { id: true, name: true } } },
  });
  if (!a) throw notFound();
  if (a.patientId !== me(req).id && a.doctor.userId !== me(req).id && me(req).role !== 'ADMIN') throw forbidden();
  res.json({ appointment: a });
});

careRouter.patch('/appointments/:id', requireAuth, async (req, res) => {
  const b = parse(z.object({ status: z.enum(['CONFIRMED', 'COMPLETED', 'CANCELLED']).optional(), doctorNote: z.string().max(3000).optional() }), req.body);
  const a = await prisma.appointment.findUnique({ where: { id: String(req.params.id) }, include: { doctor: true } });
  if (!a) throw notFound();
  const isDoctor = a.doctor.userId === me(req).id;
  const isPatient = a.patientId === me(req).id;
  if (!isDoctor && !isPatient) throw forbidden();
  if (isPatient && (b.doctorNote || (b.status && b.status !== 'CANCELLED'))) throw forbidden('Patients can only cancel');
  const updated = await prisma.appointment.update({ where: { id: a.id }, data: b });
  if (b.status === 'CANCELLED' && a.slotId) await prisma.availabilitySlot.update({ where: { id: a.slotId }, data: { booked: false } });
  const other = isDoctor ? a.patientId : a.doctor.userId;
  if (b.status) await notify(other, `Appointment ${b.status.toLowerCase()}`, `Appointment ${a.code} is now ${b.status.toLowerCase()}.`, isDoctor ? '/appointments' : '/doctor');
  if (b.doctorNote && isDoctor) await notify(a.patientId, 'Your doctor added notes', `Notes are available for appointment ${a.code}.`, '/appointments');
  res.json({ appointment: updated });
});

// ─────────── Doctor portal: availability ───────────

careRouter.get('/doctor/slots', requireAuth, requireRole('DOCTOR'), async (req, res) => {
  const doc = await prisma.doctorProfile.findUnique({ where: { userId: me(req).id } });
  if (!doc) return res.json({ slots: [] });
  res.json({ slots: await prisma.availabilitySlot.findMany({ where: { doctorId: doc.id, startsAt: { gte: new Date() } }, orderBy: { startsAt: 'asc' } }) });
});

/** Generate slots: for each chosen date, from start to end time in N-minute blocks (IST). */
careRouter.post('/doctor/slots', requireAuth, requireRole('DOCTOR'), async (req, res) => {
  const b = parse(
    z.object({
      dates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).min(1).max(31),
      start: z.string().regex(/^\d{2}:\d{2}$/),
      end: z.string().regex(/^\d{2}:\d{2}$/),
      minutes: z.number().int().min(10).max(120).default(20),
    }),
    req.body,
  );
  const doc = await prisma.doctorProfile.findUnique({ where: { userId: me(req).id } });
  if (!doc) throw notFound('Doctor profile missing');
  const data: { doctorId: string; startsAt: Date; endsAt: Date }[] = [];
  for (const d of b.dates) {
    let t = new Date(`${d}T${b.start}:00+05:30`);
    const end = new Date(`${d}T${b.end}:00+05:30`);
    while (t.getTime() + b.minutes * 60000 <= end.getTime()) {
      if (t > new Date()) data.push({ doctorId: doc.id, startsAt: t, endsAt: new Date(t.getTime() + b.minutes * 60000) });
      t = new Date(t.getTime() + b.minutes * 60000);
    }
  }
  const existing = await prisma.availabilitySlot.findMany({ where: { doctorId: doc.id, startsAt: { in: data.map((x) => x.startsAt) } }, select: { startsAt: true } });
  const taken = new Set(existing.map((e) => e.startsAt.getTime()));
  const fresh = data.filter((x) => !taken.has(x.startsAt.getTime()));
  await prisma.availabilitySlot.createMany({ data: fresh });
  res.status(201).json({ created: fresh.length });
});

careRouter.delete('/doctor/slots/:id', requireAuth, requireRole('DOCTOR'), async (req, res) => {
  const doc = await prisma.doctorProfile.findUnique({ where: { userId: me(req).id } });
  await prisma.availabilitySlot.deleteMany({ where: { id: String(req.params.id), doctorId: doc?.id ?? '-', booked: false } });
  res.json({ ok: true });
});

careRouter.patch('/doctor/profile', requireAuth, requireRole('DOCTOR'), async (req, res) => {
  const b = parse(
    z.object({
      bio: z.string().max(800).optional(),
      fee: z.number().int().min(0).max(10000).optional(),
      freeForRural: z.boolean().optional(),
      teleconsult: z.boolean().optional(),
      languages: z.array(z.string()).max(10).optional(),
      clinicName: z.string().max(120).optional(),
      address: z.string().max(200).optional(),
      lat: z.number().nullable().optional(),
      lng: z.number().nullable().optional(),
    }),
    req.body,
  );
  res.json({ doctor: await prisma.doctorProfile.update({ where: { userId: me(req).id }, data: b }) });
});

// ─────────── Facilities (Find Care map) ───────────

careRouter.get('/facilities', async (req, res) => {
  const q = parse(
    z.object({
      type: z.string().optional(),
      state: z.string().optional(),
      district: z.string().optional(),
      freePads: z.coerce.boolean().optional(),
      lat: z.coerce.number().optional(),
      lng: z.coerce.number().optional(),
      radiusKm: z.coerce.number().min(1).max(500).default(50),
    }),
    req.query,
  );
  const where: Prisma.FacilityWhereInput = { verified: true };
  if (q.type && q.type !== 'ALL') where.type = { in: q.type.split(',') as Prisma.EnumFacilityTypeFilter['in'] };
  if (q.state) where.state = q.state;
  if (q.district) where.district = { contains: q.district };
  if (q.freePads) where.freePads = true;
  let list = (await prisma.facility.findMany({ where, take: 500 })).map((f) => ({
    ...f,
    distanceKm: q.lat !== undefined && q.lng !== undefined ? haversineKm(q.lat, q.lng, f.lat, f.lng) : null,
  }));
  if (q.lat !== undefined && q.lng !== undefined) list = list.filter((f) => (f.distanceKm ?? 0) <= q.radiusKm).sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  res.json({ facilities: list });
});

/** Live OpenStreetMap results around a point. */
careRouter.get('/facilities/nearby', async (req, res) => {
  const q = parse(z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180), radiusKm: z.coerce.number().min(1).max(25).default(8) }), req.query);
  res.json({ places: await overpassNearby(q.lat, q.lng, q.radiusKm) });
});

careRouter.post('/facilities', requireAuth, requireRole('ADMIN', 'ASHA'), async (req, res) => {
  const b = parse(
    z.object({
      name: z.string().min(2).max(140),
      type: z.enum(['PHC', 'CHC', 'DISTRICT_HOSPITAL', 'HOSPITAL', 'CLINIC', 'PHARMACY', 'JAN_AUSHADHI', 'PAD_BANK', 'ANGANWADI']),
      address: z.string().min(2).max(240),
      district: z.string().min(2).max(60),
      state: z.string().min(2).max(60),
      lat: z.number(),
      lng: z.number(),
      phone: z.string().max(20).optional(),
      hours: z.string().max(80).optional(),
      services: z.array(z.string()).default([]),
      freePads: z.boolean().default(false),
    }),
    req.body,
  );
  res.status(201).json({ facility: await prisma.facility.create({ data: { ...b, verified: me(req).role === 'ADMIN' } }) });
});

// ─────────── ASHA / ANM rural bridge ───────────

careRouter.get('/asha', async (req, res) => {
  const q = parse(z.object({ state: z.string().optional(), district: z.string().optional() }), req.query);
  const where: Prisma.AshaWorkerWhereInput = {};
  if (q.state) where.state = q.state;
  if (q.district) where.district = { contains: q.district };
  res.json({ workers: await prisma.ashaWorker.findMany({ where, orderBy: [{ state: 'asc' }, { district: 'asc' }], take: 100 }) });
});

careRouter.post('/asha/callback', requireAuth, async (req, res) => {
  const b = parse(z.object({ ashaId: z.string().optional(), phone: z.string().trim().min(10).max(15), topic: z.string().trim().min(3).max(300), preferredTime: z.string().max(60).optional() }), req.body);
  const cb = await prisma.ashaCallback.create({ data: { ...b, requesterId: me(req).id } });
  if (b.ashaId) {
    const w = await prisma.ashaWorker.findUnique({ where: { id: b.ashaId } });
    if (w?.userId) await notify(w.userId, 'New call-back request', `${me(req).name} requested a call about: ${b.topic.slice(0, 80)}`, '/asha-portal');
  }
  res.status(201).json({ callback: cb });
});

careRouter.get('/asha/callbacks/mine', requireAuth, async (req, res) => {
  res.json({ callbacks: await prisma.ashaCallback.findMany({ where: { requesterId: me(req).id }, include: { asha: { select: { name: true, phone: true } } }, orderBy: { createdAt: 'desc' } }) });
});

/** ASHA portal: requests assigned to me plus unassigned ones in my district. */
careRouter.get('/asha/callbacks', requireAuth, requireRole('ASHA'), async (req, res) => {
  const w = await prisma.ashaWorker.findUnique({ where: { userId: me(req).id } });
  const callbacks = await prisma.ashaCallback.findMany({
    where: w
      ? { OR: [{ ashaId: w.id }, { ashaId: null, requester: { profile: { district: { equals: w.district } } } }] }
      : { ashaId: null },
    include: { requester: { select: { name: true, profile: { select: { age: true, lifeStage: true, district: true, city: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ callbacks });
});

careRouter.patch('/asha/callbacks/:id', requireAuth, requireRole('ASHA'), async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(['CLAIMED', 'FULFILLED', 'CANCELLED']) }), req.body);
  const w = await prisma.ashaWorker.findUnique({ where: { userId: me(req).id } });
  const cb = await prisma.ashaCallback.update({ where: { id: String(req.params.id) }, data: { status, ...(w && status === 'CLAIMED' ? { ashaId: w.id } : {}) } });
  await notify(cb.requesterId, status === 'FULFILLED' ? 'Health worker call completed' : 'A health worker will call you', status === 'CLAIMED' ? `${me(req).name} will call you soon.` : 'Thank you for reaching out.', '/rural');
  res.json({ callback: cb });
});

// ─────────── Messaging (consults & opt-in peer DMs) ───────────

export async function ensureConversation(a: string, b: string, kind: 'DIRECT' | 'CONSULT') {
  const existing = await prisma.conversation.findFirst({ where: { AND: [{ members: { some: { userId: a } } }, { members: { some: { userId: b } } }] } });
  if (existing) return existing;
  return prisma.conversation.create({ data: { kind, members: { create: [{ userId: a }, { userId: b }] } } });
}
