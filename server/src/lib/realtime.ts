import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { env } from './env.js';
import { prisma } from './prisma.js';
import { COOKIE, userFromToken } from '../middleware/auth.js';

let io: Server | null = null;

function cookieValue(header: string | undefined, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function initRealtime(server: HttpServer) {
  io = new Server(server, { cors: { origin: env.CLIENT_URL, credentials: true } });
  io.on('connection', async (socket) => {
    const token = cookieValue(socket.handshake.headers.cookie, COOKIE) ?? (socket.handshake.auth?.token as string | undefined) ?? null;
    const user = await userFromToken(token);
    if (!user) {
      socket.disconnect(true);
      return;
    }
    socket.join(`user:${user.id}`);
    socket.on('typing', async ({ conversationId }: { conversationId: string }) => {
      const members = await prisma.conversationMember.findMany({ where: { conversationId }, select: { userId: true } });
      if (!members.some((m) => m.userId === user.id)) return;
      for (const m of members) if (m.userId !== user.id) io?.to(`user:${m.userId}`).emit('typing', { conversationId, userId: user.id });
    });
  });
  return io;
}

export function emitToUser(userId: string, event: string, payload: unknown) {
  io?.to(`user:${userId}`).emit(event, payload);
}

export async function notify(userId: string, title: string, body: string, link?: string) {
  const n = await prisma.notification.create({ data: { userId, title, body, link } });
  emitToUser(userId, 'notification', n);
  return n;
}
