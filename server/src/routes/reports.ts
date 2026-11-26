import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { forbidden, notFound, parse } from '../lib/http.js';
import { addDays, parseDay, todayDay } from '../lib/dates.js';
import { me, requireAuth, requireRole } from '../middleware/auth.js';
import { buildReport, renderReportPdf } from '../services/report.js';
import { notify } from '../lib/realtime.js';

export const reportsRouter = Router();
reportsRouter.use(requireAuth);

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const rangeSchema = z.object({ from: day.optional(), to: day.optional() });

function range(q: unknown) {
  const r = parse(rangeSchema, q);
  const to = r.to ? parseDay(r.to) : todayDay();
  const from = r.from ? parseDay(r.from) : addDays(to, -89);
  return { from, to };
}

reportsRouter.get('/', async (req, res) => {
  const { from, to } = range(req.query);
  res.json({ report: await buildReport(me(req).id, from, to) });
});

reportsRouter.get('/pdf', async (req, res) => {
  const { from, to } = range(req.query);
  const report = await buildReport(me(req).id, from, to);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="vijayaa-health-report-${report.range.to}.pdf"`);
  renderReportPdf(report).pipe(res);
});

// ─────────── Sharing with doctors ───────────

reportsRouter.post('/share', async (req, res) => {
  const b = parse(z.object({ doctorId: z.string(), from: day, to: day, note: z.string().max(500).optional() }), req.body);
  const doctor = await prisma.doctorProfile.findUnique({ where: { id: b.doctorId }, include: { user: true } });
  if (!doctor || !doctor.user.verified) throw notFound('Doctor not found');
  const share = await prisma.reportShare.create({
    data: { userId: me(req).id, doctorId: doctor.id, fromDate: parseDay(b.from), toDate: parseDay(b.to), note: b.note },
  });
  await notify(doctor.userId, 'New health report shared', `${me(req).name} shared a health report with you.`, `/doctor/reports/${share.id}`);
  res.status(201).json({ share });
});

reportsRouter.get('/shares', async (req, res) => {
  const shares = await prisma.reportShare.findMany({
    where: { userId: me(req).id },
    include: { doctor: { select: { id: true, specialization: true, user: { select: { name: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ shares });
});

reportsRouter.delete('/shares/:id', async (req, res) => {
  await prisma.reportShare.deleteMany({ where: { id: String(req.params.id), userId: me(req).id } });
  res.json({ ok: true });
});

/** Doctor: list reports shared with me. */
reportsRouter.get('/received', requireRole('DOCTOR'), async (req, res) => {
  const doctor = await prisma.doctorProfile.findUnique({ where: { userId: me(req).id } });
  if (!doctor) return res.json({ shares: [] });
  const shares = await prisma.reportShare.findMany({
    where: { doctorId: doctor.id },
    include: { user: { select: { id: true, name: true, profile: { select: { age: true, lifeStage: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ shares });
});

async function sharedReportFor(doctorUserId: string, shareId: string) {
  const share = await prisma.reportShare.findUnique({ where: { id: shareId }, include: { doctor: true } });
  if (!share) throw notFound();
  if (share.doctor.userId !== doctorUserId) throw forbidden();
  return { share, report: await buildReport(share.userId, share.fromDate, share.toDate) };
}

reportsRouter.get('/received/:id', requireRole('DOCTOR'), async (req, res) => {
  const { share, report } = await sharedReportFor(me(req).id, String(req.params.id));
  res.json({ share, report });
});

reportsRouter.get('/received/:id/pdf', requireRole('DOCTOR'), async (req, res) => {
  const { report } = await sharedReportFor(me(req).id, String(req.params.id));
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="vijayaa-report-${report.patient.name.replace(/\s+/g, '-')}.pdf"`);
  renderReportPdf(report).pipe(res);
});
