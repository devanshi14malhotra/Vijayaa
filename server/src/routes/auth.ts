import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { badRequest, parse, unauthorized } from '../lib/http.js';
import { randomAlias, randomColor } from '../lib/ids.js';
import { COOKIE, me, requireAuth, setAuthCookie, signToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { env } from '../lib/env.js';

export const authRouter = Router();

const publicUser = {
  id: true,
  email: true,
  name: true,
  phone: true,
  role: true,
  language: true,
  lowDataMode: true,
  avatarColor: true,
  alias: true,
  verified: true,
  onboarded: true,
  createdAt: true,
  profile: true,
  doctorProfile: { select: { id: true, specialization: true } },
  ashaProfile: { select: { id: true, district: true, state: true } },
} as const;

async function uniqueAlias(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const a = randomAlias();
    if (!(await prisma.user.findUnique({ where: { alias: a } }))) return a;
  }
  return `${randomAlias()}${Date.now() % 10000}`;
}

const signupSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  language: z.enum(['en', 'hi']).default('en'),
  role: z.enum(['USER', 'VOLUNTEER', 'DOCTOR', 'ASHA']).default('USER'),
  phone: z.string().trim().max(20).optional(),
  doctor: z
    .object({
      specialization: z.string().min(2).max(60),
      qualifications: z.string().min(2).max(120),
      experienceYrs: z.coerce.number().int().min(0).max(60),
      languages: z.array(z.string()).min(1).max(10),
      clinicName: z.string().min(2).max(120),
      address: z.string().min(2).max(200),
      city: z.string().min(2).max(60),
      state: z.string().min(2).max(60),
      fee: z.coerce.number().int().min(0).max(10000).default(0),
      bio: z.string().max(800).default(''),
    })
    .optional(),
  asha: z
    .object({
      village: z.string().min(2).max(80),
      district: z.string().min(2).max(60),
      state: z.string().min(2).max(60),
      role: z.enum(['ASHA', 'ANM', 'AWW']).default('ASHA'),
    })
    .optional(),
});

authRouter.post('/signup', authLimiter, async (req, res) => {
  const body = parse(signupSchema, req.body);
  if (body.role === 'DOCTOR' && !body.doctor) throw badRequest('Doctor details are required');
  if (body.role === 'ASHA' && (!body.asha || !body.phone)) throw badRequest('Village, district, state and phone are required for health workers');
  const exists = await prisma.user.findUnique({ where: { email: body.email } });
  if (exists) throw badRequest('An account with this email already exists. Try logging in.');

  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email,
      passwordHash: await bcrypt.hash(body.password, 10),
      language: body.language,
      role: body.role,
      phone: body.phone,
      alias: await uniqueAlias(),
      avatarColor: randomColor(),
      onboarded: body.role !== 'USER',
      profile: { create: { lifeStage: body.role === 'USER' ? 'MENSTRUATING' : 'SUPPORTER' } },
      ...(body.doctor
        ? { doctorProfile: { create: { ...body.doctor, bio: body.doctor.bio || `${body.doctor.specialization} at ${body.doctor.clinicName}.` } } }
        : {}),
      ...(body.asha
        ? { ashaProfile: { create: { name: body.name, phone: body.phone!, village: body.asha.village, district: body.asha.district, state: body.asha.state, role: body.asha.role, languages: [body.language === 'hi' ? 'Hindi' : 'English'] } } }
        : {}),
    },
    select: publicUser,
  });
  setAuthCookie(res, signToken(user.id));
  res.status(201).json({ user });
});

const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

authRouter.post('/login', authLimiter, async (req, res) => {
  const { email, password } = parse(loginSchema, req.body);
  const u = await prisma.user.findUnique({ where: { email } });
  if (!u || !(await bcrypt.compare(password, u.passwordHash))) throw unauthorized('Email or password is incorrect');
  setAuthCookie(res, signToken(u.id));
  const user = await prisma.user.findUnique({ where: { id: u.id }, select: publicUser });
  res.json({ user });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE, { path: '/', sameSite: 'lax', secure: env.isProd });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: me(req).id }, select: publicUser });
  const unread = await prisma.notification.count({ where: { userId: me(req).id, read: false } });
  res.json({ user, unreadNotifications: unread });
});

const updateSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  language: z.enum(['en', 'hi']).optional(),
  lowDataMode: z.boolean().optional(),
});

authRouter.patch('/me', requireAuth, async (req, res) => {
  const data = parse(updateSchema, req.body);
  const user = await prisma.user.update({ where: { id: me(req).id }, data, select: publicUser });
  res.json({ user });
});

authRouter.post('/me/password', requireAuth, authLimiter, async (req, res) => {
  const { current, next } = parse(z.object({ current: z.string(), next: z.string().min(8).max(100) }), req.body);
  const u = await prisma.user.findUniqueOrThrow({ where: { id: me(req).id } });
  if (!(await bcrypt.compare(current, u.passwordHash))) throw badRequest('Current password is incorrect');
  await prisma.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  res.json({ ok: true });
});

/** Export all personal data (privacy). */
authRouter.get('/me/export', requireAuth, async (req, res) => {
  const id = me(req).id;
  const data = await prisma.user.findUnique({
    where: { id },
    select: {
      ...publicUser,
      cycles: true,
      dailyLogs: true,
      reminders: true,
      chatMessages: true,
      posts: true,
      comments: true,
      questions: true,
      appointments: true,
      padRequests: true,
    },
  });
  res.setHeader('Content-Disposition', 'attachment; filename="vijayaa-my-data.json"');
  res.json(data);
});

/** Permanently delete account and all personal data. */
authRouter.delete('/me', requireAuth, async (req, res) => {
  const { password } = parse(z.object({ password: z.string() }), req.body);
  const u = await prisma.user.findUniqueOrThrow({ where: { id: me(req).id } });
  if (!(await bcrypt.compare(password, u.passwordHash))) throw badRequest('Password is incorrect');
  await prisma.user.delete({ where: { id: u.id } });
  res.clearCookie(COOKIE, { path: '/' });
  res.json({ ok: true });
});
