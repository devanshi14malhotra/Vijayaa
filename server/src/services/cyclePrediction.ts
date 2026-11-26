import { addDays, diffDays, iso, toDay } from '../lib/dates.js';

export interface CycleInput {
  startDate: Date;
  endDate: Date | null;
}

export type Phase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal' | 'unknown';

export interface CyclePrediction {
  hasData: boolean;
  avgCycleLength: number;
  avgPeriodLength: number;
  cycleLengths: number[];
  variability: number; // max - min of recent cycle lengths
  regularity: 'regular' | 'somewhat_irregular' | 'irregular' | 'insufficient_data';
  lastPeriodStart: string | null;
  currentCycleDay: number | null;
  phase: Phase;
  nextPeriodStart: string | null;
  nextPeriodEnd: string | null;
  daysUntilNextPeriod: number | null;
  lateByDays: number;
  ovulationDate: string | null;
  fertileWindow: { start: string; end: string } | null;
  pmsWindow: { start: string; end: string } | null;
  onPeriodNow: boolean;
  flags: string[]; // e.g. LONG_CYCLES, SHORT_CYCLES, MISSED_3_MONTHS, LONG_PERIODS
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/**
 * Predicts upcoming cycle events from logged period start dates.
 * - Average of up to the last 6 plausible cycle lengths (15–90 days); falls back to the profile default.
 * - Ovulation ≈ 14 days before the next period (luteal phase is the more constant half).
 * - Fertile window = 5 days before ovulation through 1 day after.
 */
export function predictCycle(
  cycles: CycleInput[],
  opts: { defaultCycle?: number; defaultPeriod?: number; today?: Date; teen?: boolean } = {},
): CyclePrediction {
  const today = toDay(opts.today ?? new Date());
  const sorted = [...cycles].map((c) => ({ start: toDay(c.startDate), end: c.endDate ? toDay(c.endDate) : null })).sort((a, b) => a.start.getTime() - b.start.getTime());

  const lengths: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const d = diffDays(sorted[i].start, sorted[i - 1].start);
    if (d >= 15 && d <= 90) lengths.push(d);
  }
  const recent = lengths.slice(-6);
  const periodLens = sorted.filter((c) => c.end).map((c) => diffDays(c.end!, c.start) + 1).filter((d) => d >= 1 && d <= 15).slice(-6);

  const avgCycle = recent.length ? Math.round(mean(recent)) : opts.defaultCycle ?? 28;
  const avgPeriod = periodLens.length ? Math.round(mean(periodLens)) : opts.defaultPeriod ?? 5;
  const variability = recent.length >= 2 ? Math.max(...recent) - Math.min(...recent) : 0;

  const maxNormal = opts.teen ? 45 : 35;
  const flags: string[] = [];
  if (recent.length >= 2 && recent.filter((l) => l > maxNormal).length >= 2) flags.push('LONG_CYCLES');
  if (recent.length >= 2 && recent.filter((l) => l < 21).length >= 2) flags.push('SHORT_CYCLES');
  if (periodLens.some((p) => p > 7)) flags.push('LONG_PERIODS');

  let regularity: CyclePrediction['regularity'] = 'insufficient_data';
  if (recent.length >= 2) regularity = variability <= 7 ? 'regular' : variability <= 14 ? 'somewhat_irregular' : 'irregular';

  const empty: CyclePrediction = {
    hasData: false,
    avgCycleLength: avgCycle,
    avgPeriodLength: avgPeriod,
    cycleLengths: recent,
    variability,
    regularity,
    lastPeriodStart: null,
    currentCycleDay: null,
    phase: 'unknown',
    nextPeriodStart: null,
    nextPeriodEnd: null,
    daysUntilNextPeriod: null,
    lateByDays: 0,
    ovulationDate: null,
    fertileWindow: null,
    pmsWindow: null,
    onPeriodNow: false,
    flags,
  };
  if (!sorted.length) return empty;

  const last = sorted[sorted.length - 1];
  const cycleDay = diffDays(today, last.start) + 1;
  if (cycleDay < 1) return { ...empty, hasData: true, lastPeriodStart: iso(last.start) };

  const nextStart = addDays(last.start, avgCycle);
  const lateBy = Math.max(0, diffDays(today, nextStart));
  if (lateBy > 0 && cycleDay > 90) flags.push('MISSED_3_MONTHS');

  const ovulation = addDays(nextStart, -14);
  const periodEnd = last.end ?? addDays(last.start, avgPeriod - 1);
  const onPeriodNow = today.getTime() >= last.start.getTime() && today.getTime() <= periodEnd.getTime() && (last.end !== null || cycleDay <= avgPeriod);

  const ovDay = diffDays(ovulation, last.start) + 1;
  let phase: Phase;
  if (onPeriodNow || cycleDay <= avgPeriod) phase = 'menstrual';
  else if (Math.abs(cycleDay - ovDay) <= 1) phase = 'ovulation';
  else if (cycleDay < ovDay) phase = 'follicular';
  else phase = 'luteal';

  return {
    ...empty,
    hasData: true,
    lastPeriodStart: iso(last.start),
    currentCycleDay: cycleDay,
    phase,
    nextPeriodStart: iso(nextStart),
    nextPeriodEnd: iso(addDays(nextStart, avgPeriod - 1)),
    daysUntilNextPeriod: diffDays(nextStart, today),
    lateByDays: lateBy,
    ovulationDate: iso(ovulation),
    fertileWindow: { start: iso(addDays(ovulation, -5)), end: iso(addDays(ovulation, 1)) },
    pmsWindow: { start: iso(addDays(nextStart, -5)), end: iso(addDays(nextStart, -1)) },
    onPeriodNow,
    flags,
  };
}

/** Which phase a given date fell in, relative to the logged cycle that contains it. */
export function phaseOnDate(date: Date, cycles: CycleInput[], avgCycle: number, avgPeriod: number): Phase {
  const d = toDay(date);
  const starts = cycles.map((c) => toDay(c.startDate)).sort((a, b) => a.getTime() - b.getTime());
  let start: Date | null = null;
  let next: Date | null = null;
  for (let i = 0; i < starts.length; i++) {
    if (starts[i].getTime() <= d.getTime()) {
      start = starts[i];
      next = starts[i + 1] ?? null;
    }
  }
  if (!start) return 'unknown';
  const len = next ? diffDays(next, start) : avgCycle;
  const day = diffDays(d, start) + 1;
  if (day > len + 10) return 'unknown';
  const ovDay = len - 14;
  if (day <= avgPeriod) return 'menstrual';
  if (Math.abs(day - ovDay) <= 1) return 'ovulation';
  return day < ovDay ? 'follicular' : 'luteal';
}
