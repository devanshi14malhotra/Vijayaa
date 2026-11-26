import { env } from '../lib/env.js';
import { callGemini } from './providers/gemini.js';
import { callGroq } from './providers/groq.js';
import { ProviderError, type CompletionRequest, type CompletionResult, type ProviderCall } from './types.js';

export interface KeySlot {
  id: string; // groq-1, groq-2, gemini-1
  kind: 'groq' | 'gemini';
  key: string;
  model: string;
  call: ProviderCall;
  cooldownUntil: number;
  uses: number;
  failures: number;
  lastError: string | null;
  lastUsedAt: number | null;
}

export class AllProvidersFailed extends Error {
  constructor(public errors: string[]) {
    super(errors.length ? `All AI providers failed: ${errors.join(' | ')}` : 'No AI providers available');
  }
}

export function makeSlot(id: string, kind: 'groq' | 'gemini', key: string, model: string, call: ProviderCall): KeySlot {
  return { id, kind, key, model, call, cooldownUntil: 0, uses: 0, failures: 0, lastError: null, lastUsedAt: null };
}

/**
 * Rotating pool of AI keys. Each request starts at the next slot (round-robin) so load is spread
 * across keys. When a key is rate-limited or erroring it is cooled down and the next one is tried.
 * If every key fails, AllProvidersFailed is thrown and the caller falls back to the rule engine.
 */
export class KeyPool {
  private rr = 0;
  constructor(
    public slots: KeySlot[],
    private timeoutMs = env.AI_TIMEOUT_MS,
  ) {}

  static fromEnv(): KeyPool {
    const slots: KeySlot[] = [];
    env.GROQ_KEYS.forEach((key, i) => slots.push(makeSlot(`groq-${i + 1}`, 'groq', key, env.GROQ_MODEL, callGroq)));
    env.GEMINI_KEYS.forEach((key, i) => slots.push(makeSlot(`gemini-${i + 1}`, 'gemini', key, env.GEMINI_MODEL, callGemini)));
    return new KeyPool(slots);
  }

  get size() {
    return this.slots.length;
  }

  /** Slots to try for the next request, rotated round-robin, skipping keys that are cooling down. */
  order(now = Date.now()): KeySlot[] {
    if (!this.slots.length) return [];
    const start = this.rr % this.slots.length;
    this.rr = (this.rr + 1) % this.slots.length;
    const rotated = [...this.slots.slice(start), ...this.slots.slice(0, start)];
    return rotated.filter((s) => s.cooldownUntil <= now);
  }

  private cooldownFor(err: unknown): number {
    if (err instanceof ProviderError) {
      if (err.status === 429) return err.retryAfterMs ?? 60_000;
      if (err.status === 401 || err.status === 403) return 60 * 60_000; // bad or revoked key
      if (err.status === 400) return 0; // problem with this request, not with the key
      if (err.status && err.status >= 500) return 15_000;
    }
    return 10_000; // timeouts / network errors
  }

  async complete(req: CompletionRequest): Promise<CompletionResult> {
    const errors: string[] = [];
    for (const slot of this.order()) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
      const t0 = Date.now();
      try {
        slot.uses++;
        slot.lastUsedAt = t0;
        const text = await slot.call(slot.key, slot.model, req, ctrl.signal);
        slot.lastError = null;
        return { text, provider: slot.id, latencyMs: Date.now() - t0 };
      } catch (err) {
        slot.failures++;
        const msg = err instanceof Error ? (err.name === 'AbortError' ? 'timeout' : err.message) : String(err);
        slot.lastError = msg;
        slot.cooldownUntil = Date.now() + this.cooldownFor(err);
        errors.push(`${slot.id}: ${msg}`);
      } finally {
        clearTimeout(timer);
      }
    }
    throw new AllProvidersFailed(errors);
  }

  status(now = Date.now()) {
    return this.slots.map((s) => ({
      id: s.id,
      kind: s.kind,
      model: s.model,
      uses: s.uses,
      failures: s.failures,
      coolingDownForSec: Math.max(0, Math.round((s.cooldownUntil - now) / 1000)),
      lastError: s.lastError,
      lastUsedAt: s.lastUsedAt ? new Date(s.lastUsedAt).toISOString() : null,
    }));
  }
}

export const keyPool = KeyPool.fromEnv();
