import { describe, expect, it } from 'vitest';
import { predictCycle, phaseOnDate } from '../src/services/cyclePrediction.js';
import { parseDay } from '../src/lib/dates.js';

const d = (s: string) => parseDay(s);

describe('predictCycle', () => {
  it('returns defaults with no data', () => {
    const p = predictCycle([], { defaultCycle: 30, defaultPeriod: 4, today: d('2026-03-01') });
    expect(p.hasData).toBe(false);
    expect(p.avgCycleLength).toBe(30);
    expect(p.avgPeriodLength).toBe(4);
    expect(p.nextPeriodStart).toBeNull();
  });

  it('averages recent cycle lengths and predicts next period, ovulation and fertile window', () => {
    const cycles = [
      { startDate: d('2026-01-01'), endDate: d('2026-01-05') },
      { startDate: d('2026-01-29'), endDate: d('2026-02-02') },
      { startDate: d('2026-02-26'), endDate: d('2026-03-02') },
    ];
    const p = predictCycle(cycles, { today: d('2026-03-10') });
    expect(p.avgCycleLength).toBe(28);
    expect(p.avgPeriodLength).toBe(5);
    expect(p.regularity).toBe('regular');
    expect(p.nextPeriodStart).toBe('2026-03-26');
    expect(p.ovulationDate).toBe('2026-03-12');
    expect(p.fertileWindow).toEqual({ start: '2026-03-07', end: '2026-03-13' });
    expect(p.currentCycleDay).toBe(13);
    expect(p.daysUntilNextPeriod).toBe(16);
    expect(p.phase).toBe('follicular');
  });

  it('detects being on period and the menstrual phase', () => {
    const p = predictCycle([{ startDate: d('2026-03-08'), endDate: null }], { today: d('2026-03-10') });
    expect(p.onPeriodNow).toBe(true);
    expect(p.phase).toBe('menstrual');
    expect(p.currentCycleDay).toBe(3);
  });

  it('flags late periods and long / irregular cycles', () => {
    const cycles = [
      { startDate: d('2025-09-01'), endDate: d('2025-09-05') },
      { startDate: d('2025-10-20'), endDate: d('2025-10-24') }, // 49
      { startDate: d('2025-12-15'), endDate: d('2025-12-19') }, // 56
    ];
    const p = predictCycle(cycles, { today: d('2026-03-30') });
    expect(p.flags).toContain('LONG_CYCLES');
    expect(p.lateByDays).toBeGreaterThan(0);
    expect(p.flags).toContain('MISSED_3_MONTHS');
  });

  it('allows longer cycles for teens before flagging', () => {
    const cycles = [
      { startDate: d('2026-01-01'), endDate: null },
      { startDate: d('2026-02-10'), endDate: null }, // 40
      { startDate: d('2026-03-22'), endDate: null }, // 40
    ];
    expect(predictCycle(cycles, { teen: true, today: d('2026-03-25') }).flags).not.toContain('LONG_CYCLES');
    expect(predictCycle(cycles, { teen: false, today: d('2026-03-25') }).flags).toContain('LONG_CYCLES');
  });

  it('ignores implausible gaps (double-logged periods)', () => {
    const cycles = [
      { startDate: d('2026-01-01'), endDate: null },
      { startDate: d('2026-01-04'), endDate: null }, // 3-day gap ignored
      { startDate: d('2026-01-31'), endDate: null }, // 27
    ];
    expect(predictCycle(cycles, { today: d('2026-02-05') }).cycleLengths).toEqual([27]);
  });
});

describe('phaseOnDate', () => {
  it('classifies dates within a logged cycle', () => {
    const cycles = [{ startDate: d('2026-01-01'), endDate: null }, { startDate: d('2026-01-29'), endDate: null }];
    expect(phaseOnDate(d('2026-01-02'), cycles, 28, 5)).toBe('menstrual');
    expect(phaseOnDate(d('2026-01-08'), cycles, 28, 5)).toBe('follicular');
    expect(phaseOnDate(d('2026-01-14'), cycles, 28, 5)).toBe('ovulation');
    expect(phaseOnDate(d('2026-01-24'), cycles, 28, 5)).toBe('luteal');
    expect(phaseOnDate(d('2025-12-20'), cycles, 28, 5)).toBe('unknown');
  });
});
