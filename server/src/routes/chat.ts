import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { parse } from '../lib/http.js';
import { addDays, todayDay } from '../lib/dates.js';
import { optionalAuth, requireAuth, me } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { sakhiChat, type ChatContext } from '../ai/ai.service.js';
import { predictCycle } from '../services/cyclePrediction.js';
import type { ChatMsg } from '../ai/types.js';
import { arr } from '../lib/json.js';

export const chatRouter = Router();

chatRouter.get('/', requireAuth, async (req, res) => {
  const messages = await prisma.chatMessage.findMany({ where: { userId: me(req).id }, orderBy: { createdAt: 'asc' }, take: 200 });
  res.json({ messages });
});

chatRouter.delete('/', requireAuth, async (req, res) => {
  await prisma.chatMessage.deleteMany({ where: { userId: me(req).id } });
  res.json({ ok: true });
});

const chatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  language: z.enum(['en', 'hi']).optional(),
  // Guests (not logged in) send their own short history since nothing is stored for them.
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(4000) })).max(12).optional(),
});

async function contextFor(userId: string): Promise<ChatContext> {
  const u = await prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { profile: true } });
  const p = u.profile;
  let cycleSummary: string | null = null;
  const cycles = await prisma.cycleLog.findMany({ where: { userId }, orderBy: { startDate: 'asc' } });
  if (cycles.length) {
    const pr = predictCycle(cycles, { defaultCycle: p?.cycleLength, defaultPeriod: p?.periodLength });
    cycleSummary = `cycle day ${pr.currentCycleDay ?? '?'}, phase ${pr.phase}, avg cycle ${pr.avgCycleLength} days, ${pr.regularity}${pr.lateByDays ? `, period late by ${pr.lateByDays} days` : ''}${pr.daysUntilNextPeriod !== null && pr.daysUntilNextPeriod >= 0 ? `, next period in ${pr.daysUntilNextPeriod} days` : ''}.`;
  }
  const recent = await prisma.dailyLog.findMany({ where: { userId, date: { gte: addDays(todayDay(), -7) } } });
  if (recent.length) {
    const totals: Record<string, number> = {};
    for (const l of recent) for (const [k, v] of Object.entries((l.symptoms ?? {}) as Record<string, number>)) totals[k] = (totals[k] ?? 0) + Number(v);
    const top = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k.replace('_', ' '));
    if (top.length) cycleSummary = `${cycleSummary ?? ''} Most-logged symptoms this week: ${top.join(', ')}.`;
  }
  return {
    name: u.name.split(' ')[0],
    language: u.language as 'en' | 'hi',
    lifeStage: p?.lifeStage,
    conditions: arr(p?.conditions),
    areaType: p?.areaType,
    age: p?.age,
    cycleSummary,
  };
}

chatRouter.post('/', aiLimiter, optionalAuth, async (req, res) => {
  const b = parse(chatSchema, req.body);

  if (!req.user) {
    const ctx: ChatContext = { name: 'friend', language: b.language ?? 'en' };
    const r = await sakhiChat(ctx, (b.history ?? []) as ChatMsg[], b.message);
    return res.json({ ...r, saved: false });
  }

  const userId = req.user.id;
  const ctx = await contextFor(userId);
  if (b.language) ctx.language = b.language;
  const past = await prisma.chatMessage.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 12 });
  const history: ChatMsg[] = past.reverse().map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));
  await prisma.chatMessage.create({ data: { userId, role: 'user', content: b.message } });
  const r = await sakhiChat(ctx, history, b.message);
  await prisma.chatMessage.create({ data: { userId, role: 'assistant', content: r.reply, provider: r.provider } });
  res.json({ ...r, saved: true });
});
