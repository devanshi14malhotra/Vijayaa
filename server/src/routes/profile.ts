import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { parse } from '../lib/http.js';
import { me, requireAuth } from '../middleware/auth.js';
import { classifyByName, reverseGeocode } from '../services/geo.js';

export const profileRouter = Router();
profileRouter.use(requireAuth);

const LIFE_STAGES = ['PRE_MENARCHE', 'MENSTRUATING', 'TRYING_TO_CONCEIVE', 'PREGNANT_POSTPARTUM', 'PERIMENOPAUSE', 'MENOPAUSE', 'SUPPORTER'] as const;

profileRouter.get('/', async (req, res) => {
  const profile = await prisma.profile.findUnique({ where: { userId: me(req).id } });
  res.json({ profile });
});

const profileSchema = z.object({
  age: z.coerce.number().int().min(8).max(100).nullable().optional(),
  gender: z.string().max(30).nullable().optional(),
  lifeStage: z.enum(LIFE_STAGES).optional(),
  conditions: z.array(z.string().max(40)).max(12).optional(),
  cycleLength: z.coerce.number().int().min(15).max(90).optional(),
  periodLength: z.coerce.number().int().min(1).max(15).optional(),
  state: z.string().max(60).nullable().optional(),
  district: z.string().max(60).nullable().optional(),
  city: z.string().max(80).nullable().optional(),
  pincode: z.string().max(10).nullable().optional(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  areaType: z.enum(['URBAN', 'RURAL', 'UNKNOWN']).optional(),
  goals: z.array(z.string().max(40)).max(10).optional(),
  dmOptIn: z.boolean().optional(),
  lastPeriodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  language: z.enum(['en', 'hi']).optional(),
  completeOnboarding: z.boolean().optional(),
});

profileRouter.put('/', async (req, res) => {
  const { lastPeriodStart, language, completeOnboarding, ...data } = parse(profileSchema, req.body);
  const userId = me(req).id;

  // Auto-classify area from place name if the client could not geolocate.
  if (!data.areaType && data.city && (data.lat === undefined || data.lat === null)) {
    const guess = classifyByName(data.city);
    if (guess !== 'UNKNOWN') data.areaType = guess;
  }

  const profile = await prisma.profile.upsert({ where: { userId }, create: { userId, ...data }, update: data });

  if (lastPeriodStart) {
    const start = new Date(`${lastPeriodStart}T00:00:00.000Z`);
    const exists = await prisma.cycleLog.findFirst({ where: { userId, startDate: start } });
    if (!exists) {
      const end = new Date(start.getTime() + (profile.periodLength - 1) * 86400000);
      await prisma.cycleLog.create({ data: { userId, startDate: start, endDate: end <= new Date() ? end : null } });
    }
  }

  const userUpdate: { language?: 'en' | 'hi'; onboarded?: boolean; lowDataMode?: boolean } = {};
  if (language) userUpdate.language = language;
  if (completeOnboarding) {
    userUpdate.onboarded = true;
    if (profile.areaType === 'RURAL') userUpdate.lowDataMode = true;
  }
  if (Object.keys(userUpdate).length) await prisma.user.update({ where: { id: userId }, data: userUpdate });

  res.json({ profile });
});

/** Reverse-geocode the user's location and classify urban / rural automatically. */
profileRouter.post('/locate', async (req, res) => {
  const { lat, lng } = parse(z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }), req.body);
  const geo = await reverseGeocode(lat, lng);
  res.json({ geo });
});
