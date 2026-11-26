import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './lib/env.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { authRouter } from './routes/auth.js';
import { profileRouter } from './routes/profile.js';
import { trackingRouter } from './routes/tracking.js';
import { reportsRouter } from './routes/reports.js';
import { chatRouter } from './routes/chat.js';
import { contentRouter } from './routes/content.js';
import { communityRouter, qaRouter } from './routes/community.js';
import { careRouter } from './routes/care.js';
import { messagesRouter } from './routes/messages.js';
import { outreachRouter } from './routes/outreach.js';
import { adminRouter } from './routes/admin.js';
import { getKeyPool } from './ai/ai.service.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  if (env.NODE_ENV !== 'test') app.use(morgan(env.isProd ? 'combined' : 'dev'));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'vijayaa-api', time: new Date().toISOString(), aiKeys: getKeyPool().size });
  });

  app.use('/api', apiLimiter);
  app.use('/api/auth', authRouter);
  app.use('/api/profile', profileRouter);
  app.use('/api/track', trackingRouter);
  app.use('/api/reports', reportsRouter);
  app.use('/api/chat', chatRouter);
  app.use('/api/content', contentRouter);
  app.use('/api/community', communityRouter);
  app.use('/api/qa', qaRouter);
  app.use('/api/care', careRouter);
  app.use('/api/messages', messagesRouter);
  app.use('/api/outreach', outreachRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', notFoundHandler);

  // In production the server also serves the built client.
  const here = path.dirname(fileURLToPath(import.meta.url));
  const clientDist = [path.resolve(here, '../../client/dist'), path.resolve(here, '../../../client/dist')].find((p) => fs.existsSync(p));
  if (clientDist) {
    app.use(express.static(clientDist, { maxAge: '7d', index: false }));
    app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
