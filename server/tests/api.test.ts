import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { KeyPool } from '../src/ai/keyPool.js';
import { setKeyPool } from '../src/ai/ai.service.js';

/** HTTP-level smoke tests that don't need a database. */
describe('API (no database)', () => {
  const app = createApp();

  it('reports health', async () => {
    const r = await request(app).get('/api/health');
    expect(r.status).toBe(200);
    expect(r.body.status).toBe('ok');
  });

  it('lets guests chat with Sakhi using the rule-based fallback', async () => {
    setKeyPool(new KeyPool([]));
    const r = await request(app).post('/api/chat').send({ message: 'मुझे PCOS है, क्या करूँ?', language: 'hi' });
    expect(r.status).toBe(200);
    expect(r.body.provider).toBe('rules');
    expect(r.body.saved).toBe(false);
    expect(r.body.reply).toMatch(/PCOS/);
  });

  it('validates input', async () => {
    const r = await request(app).post('/api/chat').send({ message: '' });
    expect(r.status).toBe(400);
  });

  it('protects private routes', async () => {
    expect((await request(app).get('/api/track/cycles')).status).toBe(401);
    expect((await request(app).get('/api/admin/stats')).status).toBe(401);
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const r = await request(app).get('/api/nope');
    expect(r.status).toBe(404);
    expect(r.body.error).toBeTruthy();
  });
});
