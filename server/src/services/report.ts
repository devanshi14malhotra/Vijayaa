import PDFDocument from 'pdfkit';
import { prisma } from '../lib/prisma.js';
import { diffDays, iso, toDay } from '../lib/dates.js';
import { SYMPTOM_LABEL, type SymptomKey } from '../data/symptoms.js';
import { predictCycle } from './cyclePrediction.js';
import { computeInsights } from './insights.js';
import { narrate } from '../ai/ai.service.js';
import { arr } from '../lib/json.js';

export interface HealthReport {
  generatedAt: string;
  range: { from: string; to: string; days: number };
  patient: { name: string; age: number | null; lifeStage: string; conditions: string[]; location: string };
  cycle: {
    periodsLogged: number;
    avgCycleLength: number;
    avgPeriodLength: number;
    regularity: string;
    cycleLengths: number[];
    lastPeriodStart: string | null;
    nextPeriodStart: string | null;
    flags: string[];
    periods: { start: string; end: string | null; flow: string | null }[];
  };
  symptoms: { key: string; label: string; avg: number; daysPresent: number; maxSeverity: number }[];
  wellbeing: { moodAvg: number | null; energyAvg: number | null; sleepAvg: number | null; painAvg: number | null; daysLogged: number };
  redFlags: string[];
  insights: { title: string; text: string }[];
  summary: string;
  summaryProvider: string;
}

const STAGE_LABEL: Record<string, string> = {
  PRE_MENARCHE: 'Pre-menarche',
  MENSTRUATING: 'Menstruating',
  TRYING_TO_CONCEIVE: 'Trying to conceive',
  PREGNANT_POSTPARTUM: 'Pregnant / postpartum',
  PERIMENOPAUSE: 'Perimenopause',
  MENOPAUSE: 'Menopause',
  SUPPORTER: 'Supporter',
};

export async function buildReport(userId: string, from: Date, to: Date): Promise<HealthReport> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { profile: true } });
  const p = user.profile;
  const [allCycles, logs] = await Promise.all([
    prisma.cycleLog.findMany({ where: { userId }, orderBy: { startDate: 'asc' } }),
    prisma.dailyLog.findMany({ where: { userId, date: { gte: toDay(from), lte: toDay(to) } }, orderBy: { date: 'asc' } }),
  ]);
  const prediction = predictCycle(allCycles, {
    defaultCycle: p?.cycleLength,
    defaultPeriod: p?.periodLength,
    teen: (p?.age ?? 30) < 19,
  });
  const days = diffDays(to, from) + 1;
  const ins = computeInsights(logs, allCycles, prediction, 'en', to, days);

  const symptoms: HealthReport['symptoms'] = [];
  for (const key of Object.keys(SYMPTOM_LABEL) as SymptomKey[]) {
    const vals = logs.map((l) => Number((l.symptoms as Record<string, number>)?.[key] ?? 0));
    const present = vals.filter((v) => v > 0);
    if (!present.length) continue;
    symptoms.push({
      key,
      label: SYMPTOM_LABEL[key],
      avg: Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10,
      daysPresent: present.length,
      maxSeverity: Math.max(...present),
    });
  }
  symptoms.sort((a, b) => b.avg - a.avg);

  const redFlags: string[] = [];
  if (prediction.flags.includes('LONG_CYCLES')) redFlags.push('Repeated cycles longer than 35 days');
  if (prediction.flags.includes('SHORT_CYCLES')) redFlags.push('Repeated cycles shorter than 21 days');
  if (prediction.flags.includes('MISSED_3_MONTHS')) redFlags.push('No period logged for over 3 months');
  if (prediction.flags.includes('LONG_PERIODS')) redFlags.push('Periods lasting more than 7 days');
  if (ins.painAvg !== null && ins.painAvg >= 7) redFlags.push(`High average pain score (${ins.painAvg}/10)`);
  if (logs.some((l) => l.flow === 'HEAVY') && logs.filter((l) => l.flow === 'HEAVY').length >= 4) redFlags.push('Frequent heavy-flow days');
  if (p?.lifeStage === 'MENOPAUSE' && logs.some((l) => l.flow && l.flow !== 'NONE')) redFlags.push('Bleeding logged after menopause — needs medical review');

  const periodsInRange = allCycles.filter((c) => c.startDate >= toDay(from) && c.startDate <= toDay(to));
  const facts = [
    `Range: ${iso(from)} to ${iso(to)} (${days} days), ${logs.length} days logged.`,
    `Life stage: ${STAGE_LABEL[p?.lifeStage ?? 'MENSTRUATING']}. Age: ${p?.age ?? 'n/a'}. Conditions: ${arr(p?.conditions).join(', ') || 'none reported'}.`,
    `Periods logged in range: ${periodsInRange.length}. Average cycle ${prediction.avgCycleLength} days, period ${prediction.avgPeriodLength} days, regularity ${prediction.regularity}. Recent cycle lengths: ${prediction.cycleLengths.join(', ') || 'n/a'}.`,
    `Top symptoms (0-5 avg): ${symptoms.slice(0, 5).map((s) => `${s.label} ${s.avg} on ${s.daysPresent} days`).join('; ') || 'none'}.`,
    `Mood avg ${ins.moodAvg ?? 'n/a'}/5, energy ${ins.energyAvg ?? 'n/a'}/5, sleep ${ins.sleepAvg ?? 'n/a'} h, pain ${ins.painAvg ?? 'n/a'}/10.`,
    redFlags.length ? `Flags: ${redFlags.join('; ')}.` : 'No red flags detected.',
  ].join('\n');

  const ai = await narrate('report', facts, 'en');
  const summary =
    ai?.text ??
    `Over ${days} days, ${logs.length} days were logged. Average cycle length was ${prediction.avgCycleLength} days with ${prediction.regularity.replace('_', ' ')} cycles. ` +
      (symptoms.length ? `The most frequent symptoms were ${symptoms.slice(0, 3).map((s) => s.label.toLowerCase()).join(', ')}. ` : 'Few symptoms were reported. ') +
      (redFlags.length ? `Points to discuss with a doctor: ${redFlags.join('; ').toLowerCase()}.` : 'No red-flag patterns were detected in this period.');

  return {
    generatedAt: new Date().toISOString(),
    range: { from: iso(from), to: iso(to), days },
    patient: {
      name: user.name,
      age: p?.age ?? null,
      lifeStage: STAGE_LABEL[p?.lifeStage ?? 'MENSTRUATING'],
      conditions: arr(p?.conditions),
      location: [p?.city, p?.district, p?.state].filter(Boolean).join(', ') || 'Not provided',
    },
    cycle: {
      periodsLogged: periodsInRange.length,
      avgCycleLength: prediction.avgCycleLength,
      avgPeriodLength: prediction.avgPeriodLength,
      regularity: prediction.regularity,
      cycleLengths: prediction.cycleLengths,
      lastPeriodStart: prediction.lastPeriodStart,
      nextPeriodStart: prediction.nextPeriodStart,
      flags: prediction.flags,
      periods: periodsInRange.map((c) => ({ start: iso(c.startDate), end: c.endDate ? iso(c.endDate) : null, flow: c.flow })),
    },
    symptoms,
    wellbeing: { moodAvg: ins.moodAvg, energyAvg: ins.energyAvg, sleepAvg: ins.sleepAvg, painAvg: ins.painAvg, daysLogged: logs.length },
    redFlags,
    insights: ins.insights.filter((i) => i.kind !== 'streak').map((i) => ({ title: i.title, text: i.text })),
    summary,
    summaryProvider: ai?.provider ?? 'rules',
  };
}

const TEAL = '#0F5E5A';
const SAFFRON = '#D97706';
const INK = '#2B2B2B';
const MUTED = '#6B6B6B';

/** Renders the report as a PDF (English; Devanagari shaping is not supported by PDFKit). */
export function renderReportPdf(r: HealthReport): PDFKit.PDFDocument {
  const doc = new PDFDocument({ size: 'A4', margin: 48, info: { Title: `Vijayaa Health Report — ${r.patient.name}`, Author: 'Vijayaa' } });
  const W = doc.page.width - 96;

  // Header band
  doc.rect(0, 0, doc.page.width, 92).fill(TEAL);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(24).text('VIJAYAA', 48, 28);
  doc.font('Helvetica').fontSize(10).text('Menstrual & Reproductive Health Report', 48, 58);
  doc.fontSize(9).text(`Generated ${new Date(r.generatedAt).toLocaleString('en-IN')}`, 48, 28, { width: W, align: 'right' });
  doc.text(`Period: ${r.range.from} to ${r.range.to}`, 48, 42, { width: W, align: 'right' });
  doc.moveDown(4);
  doc.y = 112;

  const section = (title: string) => {
    if (doc.y > doc.page.height - 140) doc.addPage();
    doc.moveDown(0.6);
    doc.fillColor(SAFFRON).font('Helvetica-Bold').fontSize(12).text(title.toUpperCase(), 48);
    doc.moveTo(48, doc.y + 2).lineTo(48 + W, doc.y + 2).strokeColor('#E8DCCB').lineWidth(1).stroke();
    doc.moveDown(0.5);
    doc.fillColor(INK).font('Helvetica').fontSize(10);
  };
  const kv = (k: string, v: string) => {
    doc.font('Helvetica-Bold').fillColor(MUTED).text(`${k}: `, { continued: true }).font('Helvetica').fillColor(INK).text(v);
  };

  section('Patient');
  kv('Name', r.patient.name);
  kv('Age', r.patient.age ? String(r.patient.age) : 'Not provided');
  kv('Life stage', r.patient.lifeStage);
  kv('Known conditions', r.patient.conditions.length ? r.patient.conditions.join(', ') : 'None reported');
  kv('Location', r.patient.location);

  section('Summary');
  doc.text(r.summary, { width: W, align: 'left', lineGap: 2 });
  doc.fontSize(8).fillColor(MUTED).text(r.summaryProvider === 'rules' ? 'Auto-generated from tracked data.' : 'AI-assisted summary of tracked data.', { width: W });
  doc.fontSize(10).fillColor(INK);

  if (r.redFlags.length) {
    section('Points to discuss with your doctor');
    for (const f of r.redFlags) doc.fillColor('#B91C1C').text(`•  ${f}`, { width: W });
    doc.fillColor(INK);
  }

  section('Menstrual cycle');
  kv('Periods logged in range', String(r.cycle.periodsLogged));
  kv('Average cycle length', `${r.cycle.avgCycleLength} days`);
  kv('Average period length', `${r.cycle.avgPeriodLength} days`);
  kv('Regularity', r.cycle.regularity.replace(/_/g, ' '));
  kv('Recent cycle lengths', r.cycle.cycleLengths.length ? r.cycle.cycleLengths.join(', ') + ' days' : 'Not enough data');
  kv('Last period started', r.cycle.lastPeriodStart ?? '—');
  kv('Next period predicted', r.cycle.nextPeriodStart ?? '—');
  if (r.cycle.periods.length) {
    doc.moveDown(0.3);
    for (const pr of r.cycle.periods) doc.text(`   ${pr.start}  →  ${pr.end ?? 'ongoing'}   ${pr.flow ? `(${pr.flow.toLowerCase()} flow)` : ''}`);
  }

  section('Symptoms (average intensity 0–5)');
  if (!r.symptoms.length) doc.text('No symptoms logged in this period.');
  for (const s of r.symptoms.slice(0, 12)) {
    const y = doc.y;
    doc.text(s.label, 48, y, { width: 150 });
    const barX = 200;
    const barW = 220;
    doc.rect(barX, y + 2, barW, 8).fill('#F3EDE4');
    doc.rect(barX, y + 2, (barW * s.avg) / 5, 8).fill(s.avg >= 3.5 ? '#B91C1C' : s.avg >= 2 ? SAFFRON : TEAL);
    doc.fillColor(INK).text(`${s.avg}  ·  ${s.daysPresent} days  ·  max ${s.maxSeverity}`, barX + barW + 10, y, { width: 140 });
    doc.y = y + 16;
    doc.x = 48;
  }

  section('Wellbeing');
  kv('Days logged', String(r.wellbeing.daysLogged));
  kv('Average mood', r.wellbeing.moodAvg !== null ? `${r.wellbeing.moodAvg} / 5` : '—');
  kv('Average energy', r.wellbeing.energyAvg !== null ? `${r.wellbeing.energyAvg} / 5` : '—');
  kv('Average sleep', r.wellbeing.sleepAvg !== null ? `${r.wellbeing.sleepAvg} hours` : '—');
  kv('Average pain', r.wellbeing.painAvg !== null ? `${r.wellbeing.painAvg} / 10` : '—');

  if (r.insights.length) {
    section('Patterns noticed');
    for (const i of r.insights) {
      doc.font('Helvetica-Bold').text(i.title, { width: W });
      doc.font('Helvetica').text(i.text, { width: W });
      doc.moveDown(0.3);
    }
  }

  doc.moveDown(1.5);
  doc.fontSize(8).fillColor(MUTED).text(
    'This report is generated from self-tracked data in the Vijayaa app. It is not a diagnosis. Please review it with a qualified healthcare professional. Emergency: 112 · Health helpline: 104 · Tele-MANAS: 14416',
    48,
    undefined,
    { width: W, align: 'center' },
  );
  doc.end();
  return doc;
}
