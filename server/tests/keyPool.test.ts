import { describe, expect, it, vi } from 'vitest';
import { KeyPool, makeSlot, AllProvidersFailed } from '../src/ai/keyPool.js';
import { ProviderError, type ProviderCall } from '../src/ai/types.js';
import { sakhiChat, setKeyPool } from '../src/ai/ai.service.js';

const req = { system: 'sys', messages: [{ role: 'user' as const, content: 'hi' }] };
const ok = (text: string): ProviderCall => async () => text;
const fail = (status: number, retryAfterMs: number | null = null): ProviderCall => async () => {
  throw new ProviderError(`HTTP ${status}`, status, retryAfterMs);
};

describe('KeyPool rotation', () => {
  it('rotates the starting key round-robin across requests', async () => {
    const pool = new KeyPool([makeSlot('groq-1', 'groq', 'a', 'm', ok('A')), makeSlot('groq-2', 'groq', 'b', 'm', ok('B')), makeSlot('gemini-1', 'gemini', 'c', 'm', ok('C'))]);
    const used = [];
    for (let i = 0; i < 4; i++) used.push((await pool.complete(req)).provider);
    expect(used).toEqual(['groq-1', 'groq-2', 'gemini-1', 'groq-1']);
  });

  it('falls through Groq1 → Groq2 → Gemini when keys are rate-limited', async () => {
    const pool = new KeyPool([makeSlot('groq-1', 'groq', 'a', 'm', fail(429, 30000)), makeSlot('groq-2', 'groq', 'b', 'm', fail(429)), makeSlot('gemini-1', 'gemini', 'c', 'm', ok('from gemini'))]);
    const r = await pool.complete(req);
    expect(r.provider).toBe('gemini-1');
    expect(r.text).toBe('from gemini');
    const st = pool.status();
    expect(st.find((s) => s.id === 'groq-1')!.coolingDownForSec).toBeGreaterThanOrEqual(29);
    expect(st.find((s) => s.id === 'groq-2')!.coolingDownForSec).toBeGreaterThanOrEqual(59);
  });

  it('skips cooling-down keys on the next request', async () => {
    const g1 = vi.fn(fail(429));
    const pool = new KeyPool([makeSlot('groq-1', 'groq', 'a', 'm', g1), makeSlot('gemini-1', 'gemini', 'c', 'm', ok('ok'))]);
    await pool.complete(req); // groq-1 fails → cooldown
    await pool.complete(req);
    await pool.complete(req);
    expect(g1).toHaveBeenCalledTimes(1);
  });

  it('puts invalid keys (401) on a long cooldown', async () => {
    const pool = new KeyPool([makeSlot('groq-1', 'groq', 'bad', 'm', fail(401)), makeSlot('gemini-1', 'gemini', 'c', 'm', ok('ok'))]);
    await pool.complete(req);
    expect(pool.status()[0].coolingDownForSec).toBeGreaterThan(3000);
  });

  it('throws AllProvidersFailed when every key fails', async () => {
    const pool = new KeyPool([makeSlot('groq-1', 'groq', 'a', 'm', fail(500)), makeSlot('gemini-1', 'gemini', 'c', 'm', fail(503))]);
    await expect(pool.complete(req)).rejects.toBeInstanceOf(AllProvidersFailed);
  });

  it('times out slow providers and moves on', async () => {
    const slow: ProviderCall = (_k, _m, _r, signal) => new Promise((_res, rej) => signal.addEventListener('abort', () => rej(Object.assign(new Error('aborted'), { name: 'AbortError' }))));
    const pool = new KeyPool([makeSlot('groq-1', 'groq', 'a', 'm', slow), makeSlot('gemini-1', 'gemini', 'c', 'm', ok('fast'))], 50);
    const r = await pool.complete(req);
    expect(r.provider).toBe('gemini-1');
    expect(pool.status()[0].lastError).toBe('timeout');
  });
});

describe('Sakhi fallback chain', () => {
  it('answers from the rule engine when all AI keys fail', async () => {
    setKeyPool(new KeyPool([makeSlot('groq-1', 'groq', 'a', 'm', fail(429)), makeSlot('groq-2', 'groq', 'b', 'm', fail(429)), makeSlot('gemini-1', 'gemini', 'c', 'm', fail(500))]));
    const r = await sakhiChat({ name: 'Priya', language: 'en' }, [], 'I have very bad period cramps');
    expect(r.provider).toBe('rules');
    expect(r.reply).toMatch(/prostaglandin/i);
  });

  it('uses the AI reply when a key works, and always prepends urgent help for red flags', async () => {
    setKeyPool(new KeyPool([makeSlot('groq-1', 'groq', 'a', 'm', ok('AI says take care.'))]));
    const r = await sakhiChat({ name: 'Priya', language: 'en' }, [], 'I fainted and I am soaking a pad every hour');
    expect(r.provider).toBe('groq-1');
    expect(r.urgent).toBe(true);
    expect(r.reply).toContain('112');
    expect(r.reply).toContain('AI says take care.');
  });
});
