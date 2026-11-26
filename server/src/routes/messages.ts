import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { badRequest, forbidden, notFound, parse } from '../lib/http.js';
import { me, requireAuth } from '../middleware/auth.js';
import { emitToUser } from '../lib/realtime.js';
import { ensureConversation } from './care.js';
import { wordlistScreen } from '../services/moderation.js';

export const messagesRouter = Router();
messagesRouter.use(requireAuth);

messagesRouter.get('/', async (req, res) => {
  const uid = me(req).id;
  const convs = await prisma.conversation.findMany({
    where: { members: { some: { userId: uid } } },
    orderBy: { updatedAt: 'desc' },
    include: {
      members: { include: { user: { select: { id: true, name: true, alias: true, role: true, avatarColor: true } } } },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });
  const out = await Promise.all(
    convs.map(async (c) => {
      const mine = c.members.find((m) => m.userId === uid)!;
      const other = c.members.find((m) => m.userId !== uid)?.user;
      const unread = await prisma.message.count({ where: { conversationId: c.id, senderId: { not: uid }, createdAt: { gt: mine.lastReadAt } } });
      // Peer DMs show the anonymous alias; consults show real names (doctor ↔ patient).
      const name = c.kind === 'CONSULT' || other?.role === 'DOCTOR' || other?.role === 'ASHA' ? other?.name : other?.alias;
      return { id: c.id, kind: c.kind, other: other ? { id: other.id, name, role: other.role, color: other.avatarColor } : null, last: c.messages[0] ?? null, unread, updatedAt: c.updatedAt };
    }),
  );
  res.json({ conversations: out });
});

/** Start a conversation. Allowed: patient ↔ their doctor, or two users who both opted in to peer messages. */
messagesRouter.post('/start', async (req, res) => {
  const { userId, alias } = parse(z.object({ userId: z.string().optional(), alias: z.string().optional() }), req.body);
  const uid = me(req).id;
  const target = userId ? await prisma.user.findUnique({ where: { id: userId }, include: { profile: true } }) : alias ? await prisma.user.findUnique({ where: { alias }, include: { profile: true } }) : null;
  if (!target) throw notFound('User not found');
  if (target.id === uid) throw badRequest('You cannot message yourself');
  const hasAppt = await prisma.appointment.findFirst({
    where: { OR: [{ patientId: uid, doctor: { userId: target.id } }, { patientId: target.id, doctor: { userId: uid } }] },
  });
  if (!hasAppt) {
    const mine = await prisma.profile.findUnique({ where: { userId: uid } });
    if (!mine?.dmOptIn) throw forbidden('Turn on "Allow peer messages" in Settings first');
    if (!target.profile?.dmOptIn) throw forbidden('This member does not accept private messages');
  }
  const conv = await ensureConversation(uid, target.id, hasAppt ? 'CONSULT' : 'DIRECT');
  res.status(201).json({ conversationId: conv.id });
});

async function membership(conversationId: string, userId: string) {
  const m = await prisma.conversationMember.findUnique({ where: { conversationId_userId: { conversationId, userId } } });
  if (!m) throw forbidden();
  return m;
}

messagesRouter.get('/:id', async (req, res) => {
  const uid = me(req).id;
  const id = String(req.params.id);
  await membership(id, uid);
  const messages = await prisma.message.findMany({ where: { conversationId: id }, orderBy: { createdAt: 'asc' }, take: 300 });
  await prisma.conversationMember.update({ where: { conversationId_userId: { conversationId: id, userId: uid } }, data: { lastReadAt: new Date() } });
  res.json({ messages });
});

messagesRouter.post('/:id', async (req, res) => {
  const uid = me(req).id;
  const id = String(req.params.id);
  await membership(id, uid);
  const { body } = parse(z.object({ body: z.string().trim().min(1).max(3000) }), req.body);
  if (wordlistScreen(body).flagged) throw badRequest('Please keep messages respectful.');
  const msg = await prisma.message.create({ data: { conversationId: id, senderId: uid, body } });
  await prisma.conversation.update({ where: { id }, data: { updatedAt: new Date() } });
  await prisma.conversationMember.update({ where: { conversationId_userId: { conversationId: id, userId: uid } }, data: { lastReadAt: new Date() } });
  const members = await prisma.conversationMember.findMany({ where: { conversationId: id } });
  for (const m of members) emitToUser(m.userId, 'message', msg);
  res.status(201).json({ message: msg });
});
