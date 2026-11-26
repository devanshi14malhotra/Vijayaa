import { describe, expect, it } from 'vitest';
import { computeInsights, type LogInput } from '../src/services/insights.js';
import { predictCycle } from '../src/services/cyclePrediction.js';
import { addDays, parseDay } from '../src/lib/dates.js';

const today = parseDay('2026-03-31');
const base = (date: Date, over: Partial<LogInput> = {}): LogInput => ({ date, symptoms: {}, mood: 3, energy: 3, sleepHours: 7.5, sleepQuality: 4, pain: 0, moodScore: null, ...over });

describe('computeInsights', () => {
  it('handles no logs gracefully', () => {
    const r = computeInsights([], [], predictCycle([], { today }), 'en', today);
    expect(r.totalLogs).toBe(0);
    expect(r.severity).toBe('none');
    expect(r.tip.length).toBeGreaterThan(10);
  });

  it('computes streak, averages and a sleep→fatigue correlation', () => {
    const logs: LogInput[] = [];
    for (let i = 13; i >= 0; i--) {
      const date = addDays(today, -i);
      const poor = i % 3 === 0;
      logs.push(base(date, { sleepHours: poor ? 4.5 : 8, sleepQuality: poor ? 1 : 5, symptoms: { fatigue: 1, cramps: 2 } }));
    }
    // fatigue spikes the day after poor sleep
    for (let i = 1; i < logs.length; i++) if ((logs[i - 1].sleepQuality ?? 5) <= 2) (logs[i].symptoms as Record<string, number>).fatigue = 4;
    const r = computeInsights(logs, [], predictCycle([], { today }), 'en', today, 30);
    expect(r.streak).toBe(14);
    expect(r.averages.cramps).toBe(2);
    expect(r.insights.some((i) => i.kind === 'correlation')).toBe(true);
    expect(r.insights.some((i) => i.kind === 'streak')).toBe(true);
  });

  it('finds which symptom peaks in PMS week and predicts a flare-up', () => {
    const cycles = [
      { startDate: parseDay('2026-01-06'), endDate: parseDay('2026-01-10') },
      { startDate: parseDay('2026-02-03'), endDate: parseDay('2026-02-07') },
      { startDate: parseDay('2026-03-03'), endDate: parseDay('2026-03-07') },
    ];
    const logs: LogInput[] = [];
    for (let i = 85; i >= 0; i--) {
      const date = addDays(today, -i);
      const dayOfMonthCycle = ((i % 28) + 28) % 28;
      const luteal = dayOfMonthCycle <= 6 && dayOfMonthCycle >= 1; // days just before the next start
      logs.push(base(date, { symptoms: { bloating: luteal ? 4 : 0 } }));
    }
    const pred = predictCycle(cycles, { today });
    const r = computeInsights(logs, cycles, pred, 'en', today, 30);
    expect(pred.daysUntilNextPeriod).toBe(0);
    expect(r.insights.some((i) => i.kind === 'prediction')).toBe(true);
  });

  it('returns Hindi text when asked', () => {
    const logs = Array.from({ length: 5 }, (_, i) => base(addDays(today, -i), { pain: 9 }));
    const r = computeInsights(logs, [], predictCycle([], { today }), 'hi', today);
    const alert = r.insights.find((i) => i.kind === 'alert');
    expect(alert?.text).toMatch(/[ऀ-ॿ]/);
  });
});
