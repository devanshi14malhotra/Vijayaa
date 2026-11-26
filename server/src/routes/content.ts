import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { notFound, parse } from '../lib/http.js';
import { me, optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';

export const contentRouter = Router();

// ─────────── Learn hub ───────────

contentRouter.get('/modules', optionalAuth, async (req, res) => {
  const modules = await prisma.module.findMany({
    orderBy: { order: 'asc' },
    include: { articles: { where: { status: 'PUBLISHED' }, select: { id: true } } },
  });
  let done = new Set<string>();
  if (req.user) {
    const prog = await prisma.progress.findMany({ where: { userId: req.user.id }, select: { articleId: true } });
    done = new Set(prog.map((p) => p.articleId));
  }
  res.json({
    modules: modules.map(({ articles, ...m }) => ({
      ...m,
      articleCount: articles.length,
      completed: articles.filter((a) => done.has(a.id)).length,
    })),
  });
});

contentRouter.get('/modules/:slug', optionalAuth, async (req, res) => {
  const mod = await prisma.module.findUnique({
    where: { slug: String(req.params.slug) },
    include: {
      articles: {
        where: { status: 'PUBLISHED' },
        orderBy: { order: 'asc' },
        select: { id: true, slug: true, titleEn: true, titleHi: true, summaryEn: true, summaryHi: true, readMins: true, tags: true },
      },
    },
  });
  if (!mod) throw notFound('Module not found');
  let done = new Set<string>();
  let saved = new Set<string>();
  if (req.user) {
    const [p, b] = await Promise.all([
      prisma.progress.findMany({ where: { userId: req.user.id }, select: { articleId: true } }),
      prisma.bookmark.findMany({ where: { userId: req.user.id }, select: { articleId: true } }),
    ]);
    done = new Set(p.map((x) => x.articleId));
    saved = new Set(b.map((x) => x.articleId));
  }
  res.json({ module: { ...mod, articles: mod.articles.map((a) => ({ ...a, completed: done.has(a.id), bookmarked: saved.has(a.id) })) } });
});

contentRouter.get('/articles', optionalAuth, async (req, res) => {
  const { q, tag } = parse(z.object({ q: z.string().max(80).optional(), tag: z.string().max(40).optional() }), req.query);
  const where: Prisma.ArticleWhereInput = { status: 'PUBLISHED' };
  if (q) {
    where.OR = [
      { titleEn: { contains: q } },
      { titleHi: { contains: q } },
      { summaryEn: { contains: q } },
      { bodyEn: { contains: q } },
      { bodyHi: { contains: q } },
      { tags: { path: '$', array_contains: q.toLowerCase() } },
    ];
  }
  if (tag) where.tags = { path: '$', array_contains: tag };
  const articles = await prisma.article.findMany({
    where,
    take: 40,
    orderBy: { views: 'desc' },
    select: { id: true, slug: true, titleEn: true, titleHi: true, summaryEn: true, summaryHi: true, readMins: true, tags: true, module: { select: { slug: true, titleEn: true, titleHi: true, color: true } } },
  });
  res.json({ articles });
});

contentRouter.get('/articles/:slug', optionalAuth, async (req, res) => {
  const article = await prisma.article.findUnique({ where: { slug: String(req.params.slug) }, include: { module: { select: { slug: true, titleEn: true, titleHi: true, color: true } } } });
  if (!article || (article.status !== 'PUBLISHED' && req.user?.role !== 'ADMIN')) throw notFound('Article not found');
  await prisma.article.update({ where: { id: article.id }, data: { views: { increment: 1 } } });
  let bookmarked = false;
  let completed = false;
  if (req.user) {
    const [b, p] = await Promise.all([
      prisma.bookmark.findUnique({ where: { userId_articleId: { userId: req.user.id, articleId: article.id } } }),
      prisma.progress.findUnique({ where: { userId_articleId: { userId: req.user.id, articleId: article.id } } }),
    ]);
    bookmarked = !!b;
    completed = !!p;
  }
  const siblings = await prisma.article.findMany({ where: { moduleId: article.moduleId, status: 'PUBLISHED' }, orderBy: { order: 'asc' }, select: { slug: true, titleEn: true, titleHi: true } });
  const idx = siblings.findIndex((s) => s.slug === article.slug);
  res.json({ article, bookmarked, completed, next: siblings[idx + 1] ?? null, prev: siblings[idx - 1] ?? null });
});

contentRouter.post('/articles/:slug/bookmark', requireAuth, async (req, res) => {
  const a = await prisma.article.findUnique({ where: { slug: String(req.params.slug) } });
  if (!a) throw notFound();
  const key = { userId_articleId: { userId: me(req).id, articleId: a.id } };
  const existing = await prisma.bookmark.findUnique({ where: key });
  if (existing) await prisma.bookmark.delete({ where: key });
  else await prisma.bookmark.create({ data: { userId: me(req).id, articleId: a.id } });
  res.json({ bookmarked: !existing });
});

contentRouter.post('/articles/:slug/complete', requireAuth, async (req, res) => {
  const { quizScore } = parse(z.object({ quizScore: z.number().int().min(0).max(100).optional() }), req.body ?? {});
  const a = await prisma.article.findUnique({ where: { slug: String(req.params.slug) } });
  if (!a) throw notFound();
  const p = await prisma.progress.upsert({
    where: { userId_articleId: { userId: me(req).id, articleId: a.id } },
    create: { userId: me(req).id, articleId: a.id, quizScore },
    update: { quizScore, completedAt: new Date() },
  });
  res.json({ progress: p });
});

contentRouter.get('/learning', requireAuth, async (req, res) => {
  const [bookmarks, progress] = await Promise.all([
    prisma.bookmark.findMany({ where: { userId: me(req).id }, include: { article: { select: { slug: true, titleEn: true, titleHi: true, readMins: true } } }, orderBy: { createdAt: 'desc' } }),
    prisma.progress.findMany({ where: { userId: me(req).id }, include: { article: { select: { slug: true, titleEn: true, titleHi: true } } }, orderBy: { completedAt: 'desc' } }),
  ]);
  res.json({ bookmarks, progress });
});

contentRouter.get('/myths', async (_req, res) => {
  res.json({ myths: await prisma.myth.findMany({ orderBy: { order: 'asc' } }) });
});

// ─────────── Exercises & wellness ───────────

contentRouter.get('/exercises', async (req, res) => {
  const { kind, for: forTag } = parse(z.object({ kind: z.string().optional(), for: z.string().optional() }), req.query);
  const where: Prisma.ExerciseWhereInput = {};
  if (kind) where.kind = kind as Prisma.ExerciseWhereInput['kind'];
  if (forTag) where.forTags = { path: '$', array_contains: forTag };
  res.json({ exercises: await prisma.exercise.findMany({ where, orderBy: [{ kind: 'asc' }, { durationMin: 'asc' }] }) });
});

contentRouter.get('/exercises/:slug', async (req, res) => {
  const ex = await prisma.exercise.findUnique({ where: { slug: String(req.params.slug) } });
  if (!ex) throw notFound('Exercise not found');
  res.json({ exercise: ex });
});

contentRouter.post('/exercises/:slug/done', requireAuth, async (req, res) => {
  const { notes } = parse(z.object({ notes: z.record(z.string(), z.unknown()).optional() }), req.body ?? {});
  const ex = await prisma.exercise.findUnique({ where: { slug: String(req.params.slug) } });
  if (!ex) throw notFound();
  const s = await prisma.exerciseSession.create({ data: { userId: me(req).id, exerciseId: ex.id, notes: notes as Prisma.InputJsonValue | undefined } });
  res.status(201).json({ session: s });
});

contentRouter.get('/exercises-history', requireAuth, async (req, res) => {
  const sessions = await prisma.exerciseSession.findMany({
    where: { userId: me(req).id },
    include: { exercise: { select: { slug: true, titleEn: true, titleHi: true, kind: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ sessions });
});

// ─────────── Rural bridge reference data ───────────

contentRouter.get('/schemes', async (_req, res) => {
  res.json({ schemes: await prisma.govScheme.findMany() });
});

contentRouter.get('/helplines', async (_req, res) => {
  res.json({ helplines: await prisma.helpline.findMany({ orderBy: [{ urgent: 'desc' }, { nameEn: 'asc' }] }) });
});

// ─────────── Admin CMS ───────────

const articleSchema = z.object({
  moduleId: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/).max(80),
  titleEn: z.string().min(3).max(140),
  titleHi: z.string().min(1).max(140),
  summaryEn: z.string().min(3).max(300),
  summaryHi: z.string().min(1).max(300),
  bodyEn: z.string().min(10),
  bodyHi: z.string().min(1),
  readMins: z.number().int().min(1).max(30).default(4),
  tags: z.array(z.string()).default([]),
  reviewedBy: z.string().max(120).nullable().optional(),
  status: z.enum(['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  order: z.number().int().default(0),
});

contentRouter.get('/admin/articles', requireAuth, requireRole('ADMIN', 'DOCTOR'), async (_req, res) => {
  const articles = await prisma.article.findMany({
    orderBy: { updatedAt: 'desc' },
    select: { id: true, slug: true, titleEn: true, status: true, reviewedBy: true, updatedAt: true, views: true, module: { select: { titleEn: true } } },
  });
  res.json({ articles });
});

contentRouter.post('/admin/articles', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const b = parse(articleSchema, req.body);
  res.status(201).json({ article: await prisma.article.create({ data: b }) });
});

contentRouter.patch('/admin/articles/:id', requireAuth, requireRole('ADMIN', 'DOCTOR'), async (req, res) => {
  const b = parse(articleSchema.partial(), req.body);
  // Doctors (expert reviewers) may only move content through review and sign off on it.
  if (me(req).role === 'DOCTOR') {
    const allowed = { status: b.status, reviewedBy: b.status === 'PUBLISHED' ? `Dr. ${me(req).name.replace(/^Dr\.?\s*/, '')}` : undefined };
    return res.json({ article: await prisma.article.update({ where: { id: String(req.params.id) }, data: allowed }) });
  }
  res.json({ article: await prisma.article.update({ where: { id: String(req.params.id) }, data: b }) });
});

contentRouter.delete('/admin/articles/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  await prisma.article.delete({ where: { id: String(req.params.id) } });
  res.json({ ok: true });
});
