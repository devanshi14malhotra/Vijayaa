/** Date helpers working in calendar days (UTC midnight), which is how @db.Date columns are stored. */
export const DAY = 24 * 60 * 60 * 1000;

export function toDay(d: Date | string): Date {
  const x = typeof d === 'string' ? new Date(d) : new Date(d.getTime());
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()));
}

/** Parse a YYYY-MM-DD string as a calendar day. */
export function parseDay(s: string): Date {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * DAY);
}

export function diffDays(a: Date, b: Date): number {
  return Math.round((toDay(a).getTime() - toDay(b).getTime()) / DAY);
}

export function iso(d: Date): string {
  return toDay(d).toISOString().slice(0, 10);
}

export function todayDay(): Date {
  return toDay(new Date());
}
