import { api } from './api';

/**
 * Offline-first daily logging for low-connectivity (rural) users:
 * when a log can't be saved, it's queued in localStorage and synced once the device is back online.
 */
const KEY = 'vj_offline_logs';

interface Pending {
  date: string;
  body: Record<string, unknown>;
  at: number;
}

function read(): Pending[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Pending[];
  } catch {
    return [];
  }
}
function write(items: Pending[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function pendingCount(): number {
  return read().length;
}

export async function saveLog(date: string, body: Record<string, unknown>): Promise<{ queued: boolean }> {
  if (!navigator.onLine) {
    write([...read().filter((p) => p.date !== date), { date, body, at: Date.now() }]);
    return { queued: true };
  }
  try {
    await api.put(`/track/logs/${date}`, body);
    return { queued: false };
  } catch (e) {
    if ((e as { status?: number }).status === 0) {
      write([...read().filter((p) => p.date !== date), { date, body, at: Date.now() }]);
      return { queued: true };
    }
    throw e;
  }
}

export async function flushQueue(): Promise<number> {
  const items = read();
  if (!items.length || !navigator.onLine) return 0;
  const remaining: Pending[] = [];
  let sent = 0;
  for (const p of items) {
    try {
      await api.put(`/track/logs/${p.date}`, p.body);
      sent++;
    } catch (e) {
      if ((e as { status?: number }).status === 0) remaining.push(p);
    }
  }
  write(remaining);
  return sent;
}
