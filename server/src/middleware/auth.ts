import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from '../lib/env.js';
import { prisma } from '../lib/prisma.js';
import { forbidden, unauthorized } from '../lib/http.js';

export interface AuthUser {
  id: string;
  role: Role;
  name: string;
  language: 'en' | 'hi';
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const COOKIE = 'vj_token';

export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '30d' });
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function readToken(req: Request): string | null {
  const c = (req.cookies as Record<string, string> | undefined)?.[COOKIE];
  if (c) return c;
  const h = req.headers.authorization;
  if (h?.startsWith('Bearer ')) return h.slice(7);
  return null;
}

export async function userFromToken(token: string | null): Promise<AuthUser | null> {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const u = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, name: true, language: true },
    });
    return u ? { ...u, language: u.language as 'en' | 'hi' } : null;
  } catch {
    return null;
  }
}

/** Attaches req.user when a valid token is present; never rejects. */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  req.user = (await userFromToken(readToken(req))) ?? undefined;
  next();
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const u = await userFromToken(readToken(req));
  if (!u) return next(unauthorized());
  req.user = u;
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(unauthorized());
    if (req.user.role !== 'ADMIN' && !roles.includes(req.user.role)) return next(forbidden());
    next();
  };
}

/** Helper for handlers behind requireAuth. */
export function me(req: Request): AuthUser {
  if (!req.user) throw unauthorized();
  return req.user;
}
