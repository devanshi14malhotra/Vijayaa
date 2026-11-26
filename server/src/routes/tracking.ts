import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { badRequest, notFound, parse } from '../lib/http.js';
import { addDays, iso, parseDay, todayDay } from '../lib/dates.js';
import { me, requireAuth } from '../middleware/auth.js';
import { predictCycle } from '../services/cyclePrediction.js';
import { computeInsights } from '../services/insights.js';
import { narrate, scoreMood } from '../ai/ai.service.js';
import { SYMPTOMS } from '../data/symptoms.js';

export const trackingRouter = Router();
trackingRouter.use(requireAuth);

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const FLOW = ['SPOTTING', 'LIGHT', 'MEDIUM', 'HEAVY'] as const;

async function predictionFor(userId: string) {
  const [profile, cycles] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.cycleLog.findMany({ where: { userId }, orderBy: { startDate: 'asc' } }),
  ]);
  return {
    profile,
    cycles,
    prediction: predictCycle(cycles, { defaultCycle: profile?.cycleLength, defaultPeriod: profile?.periodLength, teen: (profile?.age ?? 30) < 19 }),
  };
}

// ─────────── Cycles ───────────

trackingRouter.get('/cycles', async (req, res) => {
  const { cycles, prediction } = await predictionFor(me(req).id);
  res.json({
    cycles: cycles.map((c) => ({ ...c, startDate: iso(c.startDate), endDate: c.endDate ? iso(c.endDate) : null })).reverse(),
    prediction,
  });
});

const cycleSchema = z.object({ startDate: day, endDate: day.nullable().optional(), flow: z.enum(FLOW).nullable().optional(), notes: z.string().max(500).nullable().optional() });

trackingRouter.post('/cycles', async (req, res) => {
  const b = parse(cycleSchema, req.body);
  const userId = me(req).id;
  const start = parseDay(b.startDate);
  const end = b.endDate ? parseDay(b.endDate) : null;
  if (end && end < start) throw badRequest('End date must be after start date');
  // Merge with a cycle that starts within 10 days (user tapped "period started" twice).
  const near = await prisma.cycleLog.findFirst({ where: { userId, startDate: { gte: addDays(start, -10), lte: addDays(start, 10) } } });
  const cycle = near
    ? await prisma.cycleLog.update({ where: { id: near.id }, data: { startDate: start, endDate: end, flow: b.flow ?? near.flow, notes: b.notes ?? near.notes } })
    : await prisma.cycleLog.create({ data: { userId, startDate: start, endDate: end, flow: b.flow ?? null, notes: b.notes ?? null } });
  const { prediction } = await predictionFor(userId);
  res.status(201).json({ cycle, prediction });
});

trackingRouter.patch('/cycles/:id', async (req, res) => {
  const b = parse(cycleSchema.partial(), req.body);
  const c = await prisma.cycleLog.findFirst({ where: { id: String(req.params.id), userId: me(req).id } });
  if (!c) throw notFound();
  const cycle = await prisma.cycleLog.update({
    where: { id: c.id },
    data: {
      ...(b.startDate ? { startDate: parseDay(b.startDate) } : {}),
      ...(b.endDate !== undefined ? { endDate: b.endDate ? parseDay(b.endDate) : null } : {}),
      ...(b.flow !== undefined ? { flow: b.flow } : {}),
      ...(b.notes !== undefined ? { notes: b.notes } : {}),
    },
  });
  res.json({ cycle });
});

/** Mark the current open period as ended today (or given date). */
trackingRouter.post('/cycles/end', async (req, res) => {
  const { date } = parse(z.object({ date: day.optional() }), req.body ?? {});
  const userId = me(req).id;
  const open = await prisma.cycleLog.findFirst({ where: { userId, endDate: null }, orderBy: { startDate: 'desc' } });
  if (!open) throw notFound('No ongoing period to end');
  const cycle = await prisma.cycleLog.update({ where: { id: open.id }, data: { endDate: date ? parseDay(date) : todayDay() } });
  res.json({ cycle });
});

trackingRouter.delete('/cycles/:id', async (req, res) => {
  const r = await prisma.cycleLog.deleteMany({ where: { id: String(req.params.id), userId: me(req).id } });
  if (!r.count) throw notFound();
  res.json({ ok: true });
});

// ─────────── Daily logs ───────────

trackingRouter.get('/logs', async (req, res) => {
  const q = parse(z.object({ from: day.optional(), to: day.optional() }), req.query);
  const to = q.to ? parseDay(q.to) : todayDay();
  const from = q.from ? parseDay(q.from) : addDays(to, -89);
  const logs = await prisma.dailyLog.findMany({ where: { userId: me(req).id, date: { gte: from, lte: to } }, orderBy: { date: 'asc' } });
  res.json({ logs: logs.map((l) => ({ ...l, date: iso(l.date) })) });
});

trackingRouter.get('/logs/:date', async (req, res) => {
  const d = parseDay(parse(day, String(req.params.date)));
  const log = await prisma.dailyLog.findUnique({ where: { userId_date: { userId: me(req).id, date: d } } });
  res.json({ log: log ? { ...log, date: iso(log.date) } : null });
});

const symptomShape = Object.fromEntries(SYMPTOMS.map((k) => [k, z.number().int().min(0).max(5).optional()])) as Record<string, z.ZodOptional<z.ZodNumber>>;
const logSchema = z.object({
  symptoms: z.object(symptomShape).default({}),
  mood: z.number().int().min(1).max(5).nullable().optional(),
  moods: z.array(z.string().max(20)).max(10).default([]),
  energy: z.number().int().min(1).max(5).nullable().optional(),
  sleepHours: z.number().min(0).max(24).nullable().optional(),
  sleepQuality: z.number().int().min(1).max(5).nullable().optional(),
  pain: z.number().int().min(0).max(10).nullable().optional(),
  flow: z.enum(['NONE', ...FLOW]).nullable().optional(),
  discharge: z.string().max(30).nullable().optional(),
  water: z.number().int().min(0).max(30).nullable().optional(),
  exercise: z.number().int().min(0).max(600).nullable().optional(),
  journal: z.string().max(5000).nullable().optional(),
});

trackingRouter.put('/logs/:date', async (req, res) => {
  const dateStr = parse(day, String(req.params.date));
  const d = parseDay(dateStr);
  const b = parse(logSchema, req.body);
  const userId = me(req).id;
  const symptoms = Object.fromEntries(Object.entries(b.symptoms).filter(([, v]) => typeof v === 'number' && v > 0));

  let moodScore: number | null = null;
  let moodLabel: string | null = null;
  if (b.journal && b.journal.trim().length >= 8) {
    const m = await scoreMood(b.journal);
    moodScore = m.score;
    moodLabel = m.label;
  }

  const data = {
    symptoms,
    mood: b.mood ?? null,
    moods: b.moods,
    energy: b.energy ?? null,
    sleepHours: b.sleepHours ?? null,
    sleepQuality: b.sleepQuality ?? null,
    pain: b.pain ?? null,
    flow: b.flow ?? null,
    discharge: b.discharge ?? null,
    water: b.water ?? null,
    exercise: b.exercise ?? null,
    journal: b.journal ?? null,
    moodScore,
    moodLabel,
  };
  const log = await prisma.dailyLog.upsert({ where: { userId_date: { userId, date: d } }, create: { userId, date: d, ...data }, update: data });

  // Logging bleeding on a day outside any cycle starts a new period automatically.
  if (b.flow && b.flow !== 'NONE') {
    const near = await prisma.cycleLog.findFirst({ where: { userId, startDate: { gte: addDays(d, -10), lte: d } }, orderBy: { startDate: 'desc' } });
    if (!near) await prisma.cycleLog.create({ data: { userId, startDate: d, flow: b.flow } });
  }
  res.json({ log: { ...log, date: iso(log.date) } });
});

trackingRouter.delete('/logs/:date', async (req, res) => {
  const d = parseDay(parse(day, String(req.params.date)));
  await prisma.dailyLog.deleteMany({ where: { userId: me(req).id, date: d } });
  res.json({ ok: true });
});

// ─────────── Insights & dashboard ───────────

trackingRouter.get('/insights', async (req, res) => {
  const { window } = parse(z.object({ window: z.coerce.number().int().min(7).max(180).default(30) }), req.query);
  const userId = me(req).id;
  const lang = me(req).language;
  const { cycles, prediction } = await predictionFor(userId);
  const logs = await prisma.dailyLog.findMany({ where: { userId, date: { gte: addDays(todayDay(), -Math.max(window * 2, 120)) } }, orderBy: { date: 'asc' } });
  const result = computeInsights(logs, cycles, prediction, lang, new Date(), window);

  // Series for charts within the window.
  const from = addDays(todayDay(), -(window - 1));
  const series = logs
    .filter((l) => l.date >= from)
    .map((l) => {
      const s = (l.symptoms ?? {}) as Record<string, number>;
      return {
        date: iso(l.date),
        burden: Object.values(s).reduce((a, b) => a + Number(b || 0), 0),
        mood: l.mood,
        energy: l.energy,
        sleep: l.sleepHours,
        pain: l.pain,
        moodScore: l.moodScore,
        ...s,
      };
    });
  res.json({ ...result, prediction, series });
});

/** AI-worded summary of the computed insights (optional, cached by client). */
trackingRouter.get('/insights/summary', async (req, res) => {
  const userId = me(req).id;
  const lang = me(req).language;
  const { cycles, prediction } = await predictionFor(userId);
  const logs = await prisma.dailyLog.findMany({ where: { userId, date: { gte: addDays(todayDay(), -60) } } });
  const r = computeInsights(logs, cycles, prediction, lang);
  if (!r.totalLogs) return res.json({ text: null, provider: 'none' });
  const facts = [
    `Logs in last 30 days: ${r.totalLogs}. Streak: ${r.streak}. Severity: ${r.severity}.`,
    `Top symptoms: ${r.topSymptoms.map((s) => `${s.key} ${s.avg}/5`).join(', ') || 'none'}.`,
    `Mood ${r.moodAvg ?? 'n/a'}/5, energy ${r.energyAvg ?? 'n/a'}/5, sleep ${r.sleepAvg ?? 'n/a'}h.`,
    `Cycle day ${prediction.currentCycleDay ?? 'n/a'}, phase ${prediction.phase}, next period in ${prediction.daysUntilNextPeriod ?? 'n/a'} days.`,
    ...r.insights.map((i) => i.text),
  ].join('\n');
  const ai = await narrate('insight', facts, lang);
  res.json({ text: ai?.text ?? r.insights[0]?.text ?? r.tip, provider: ai?.provider ?? 'rules' });
});

// ─────────── Reminders ───────────

const reminderSchema = z.object({
  kind: z.enum(['PERIOD', 'MEDICINE', 'WATER', 'LOG', 'APPOINTMENT', 'IRON']),
  title: z.string().trim().min(1).max(80),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  days: z.array(z.enum(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'])).default([]),
  active: z.boolean().default(true),
});

trackingRouter.get('/reminders', async (req, res) => {
  res.json({ reminders: await prisma.reminder.findMany({ where: { userId: me(req).id }, orderBy: { time: 'asc' } }) });
});
trackingRouter.post('/reminders', async (req, res) => {
  const b = parse(reminderSchema, req.body);
  res.status(201).json({ reminder: await prisma.reminder.create({ data: { ...b, userId: me(req).id } }) });
});
trackingRouter.patch('/reminders/:id', async (req, res) => {
  const b = parse(reminderSchema.partial(), req.body);
  const r = await prisma.reminder.updateMany({ where: { id: String(req.params.id), userId: me(req).id }, data: b });
  if (!r.count) throw notFound();
  res.json({ ok: true });
});
trackingRouter.delete('/reminders/:id', async (req, res) => {
  await prisma.reminder.deleteMany({ where: { id: String(req.params.id), userId: me(req).id } });
  res.json({ ok: true });
});

// ─────────── Notifications ───────────

trackingRouter.get('/notifications', async (req, res) => {
  const items = await prisma.notification.findMany({ where: { userId: me(req).id }, orderBy: { createdAt: 'desc' }, take: 50 });
  res.json({ notifications: items });
});
trackingRouter.post('/notifications/read', async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: me(req).id, read: false }, data: { read: true } });
  res.json({ ok: true });
});
