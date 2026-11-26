import { addDays, diffDays, iso, toDay } from '../lib/dates.js';
import { SYMPTOMS, SYMPTOM_LABEL, SYMPTOM_TIPS, type SymptomKey } from '../data/symptoms.js';
import { phaseOnDate, type CycleInput, type CyclePrediction, type Phase } from './cyclePrediction.js';

export interface LogInput {
  date: Date;
  symptoms: unknown;
  mood: number | null;
  energy: number | null;
  sleepHours: number | null;
  sleepQuality: number | null;
  pain: number | null;
  moodScore: number | null;
}

export interface Insight {
  kind: 'pattern' | 'prediction' | 'correlation' | 'trend' | 'alert' | 'streak';
  title: string;
  text: string;
  tone: 'info' | 'positive' | 'warning';
}

type Lang = 'en' | 'hi';
const sym = (l: LogInput): Record<string, number> => {
  const s = (l.symptoms ?? {}) as Record<string, unknown>;
  const out: Record<string, number> = {};
  for (const k of SYMPTOMS) {
    const v = Number(s[k] ?? 0);
    out[k] = Number.isFinite(v) ? Math.max(0, Math.min(5, v)) : 0;
  }
  return out;
};
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const r1 = (n: number) => Math.round(n * 10) / 10;
const burden = (l: LogInput) => Object.values(sym(l)).reduce((a, b) => a + b, 0);

const HI_LABEL: Record<SymptomKey, string> = {
  cramps: 'ऐंठन', bloating: 'पेट फूलना', headache: 'सिरदर्द', back_pain: 'कमर दर्द', breast_tenderness: 'स्तनों में दर्द',
  acne: 'मुँहासे', fatigue: 'थकान', nausea: 'जी मिचलाना', cravings: 'खाने की तलब', hot_flash: 'हॉट फ़्लैश',
  night_sweats: 'रात को पसीना', brain_fog: 'भूलने की समस्या', joint_pain: 'जोड़ों में दर्द', vaginal_dryness: 'योनि सूखापन',
  anxiety: 'घबराहट', irritability: 'चिड़चिड़ापन', low_mood: 'उदासी', insomnia: 'अनिद्रा', hair_fall: 'बाल झड़ना', excess_hair: 'अधिक बाल',
};
const label = (k: SymptomKey, lang: Lang) => (lang === 'hi' ? HI_LABEL[k] : SYMPTOM_LABEL[k].toLowerCase());
const PHASE_HI: Record<Phase, string> = { menstrual: 'पीरियड के दिनों', follicular: 'फ़ॉलिक्युलर चरण', ovulation: 'ओव्यूलेशन', luteal: 'पीरियड से पहले के हफ़्ते (PMS)', unknown: '' };
const PHASE_EN: Record<Phase, string> = { menstrual: 'your period', follicular: 'the follicular phase', ovulation: 'ovulation', luteal: 'the week before your period (PMS)', unknown: '' };

export interface InsightsResult {
  totalLogs: number;
  streak: number;
  window: number;
  averages: Partial<Record<SymptomKey, number>>;
  topSymptoms: { key: SymptomKey; avg: number }[];
  moodAvg: number | null;
  energyAvg: number | null;
  sleepAvg: number | null;
  painAvg: number | null;
  burdenChangePct: number | null;
  severity: 'none' | 'mild' | 'moderate' | 'high';
  phaseAverages: Partial<Record<Phase, number>>;
  insights: Insight[];
  tip: string;
}

export function computeInsights(
  logsIn: LogInput[],
  cycles: CycleInput[],
  prediction: CyclePrediction,
  lang: Lang,
  today = new Date(),
  windowDays = 30,
): InsightsResult {
  const t = toDay(today);
  const logs = [...logsIn].sort((a, b) => a.date.getTime() - b.date.getTime());
  const inWindow = logs.filter((l) => diffDays(t, l.date) < windowDays && diffDays(t, l.date) >= 0);
  const prevWindow = logs.filter((l) => diffDays(t, l.date) >= windowDays && diffDays(t, l.date) < windowDays * 2);

  // streak: consecutive days with a log, ending today or yesterday
  const dates = new Set(logs.map((l) => iso(l.date)));
  let streak = 0;
  let cursor = dates.has(iso(t)) ? t : addDays(t, -1);
  while (dates.has(iso(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  const averages: Partial<Record<SymptomKey, number>> = {};
  for (const k of SYMPTOMS) {
    const a = avg(inWindow.map((l) => sym(l)[k]));
    if (a > 0) averages[k] = r1(a);
  }
  const topSymptoms = (Object.entries(averages) as [SymptomKey, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([key, a]) => ({ key, avg: a }));

  const nums = (f: (l: LogInput) => number | null) => inWindow.map(f).filter((x): x is number => x !== null && x !== undefined);
  const moodAvg = nums((l) => l.mood).length ? r1(avg(nums((l) => l.mood))) : null;
  const energyAvg = nums((l) => l.energy).length ? r1(avg(nums((l) => l.energy))) : null;
  const sleepAvg = nums((l) => l.sleepHours).length ? r1(avg(nums((l) => l.sleepHours))) : null;
  const painAvg = nums((l) => l.pain).length ? r1(avg(nums((l) => l.pain))) : null;

  const curBurden = avg(inWindow.map(burden));
  const prevBurden = avg(prevWindow.map(burden));
  const burdenChangePct = prevWindow.length >= 3 && prevBurden > 0 ? Math.round(((curBurden - prevBurden) / prevBurden) * 100) : null;
  const topAvg = topSymptoms[0]?.avg ?? 0;
  const severity: InsightsResult['severity'] = !inWindow.length ? 'none' : topAvg >= 3.5 ? 'high' : topAvg >= 2 ? 'moderate' : topAvg > 0 ? 'mild' : 'none';

  const insights: Insight[] = [];
  const hi = lang === 'hi';

  // 1. Phase patterns: which symptom peaks in which phase
  const phaseAverages: Partial<Record<Phase, number>> = {};
  const byPhase: Record<Phase, LogInput[]> = { menstrual: [], follicular: [], ovulation: [], luteal: [], unknown: [] };
  if (cycles.length) {
    for (const l of logs.slice(-120)) byPhase[phaseOnDate(l.date, cycles, prediction.avgCycleLength, prediction.avgPeriodLength)].push(l);
    for (const p of ['menstrual', 'follicular', 'ovulation', 'luteal'] as Phase[]) if (byPhase[p].length) phaseAverages[p] = r1(avg(byPhase[p].map(burden)));
  }
  let peak: { key: SymptomKey; phase: Phase; diff: number } | null = null;
  if (byPhase.follicular.length >= 2) {
    for (const k of SYMPTOMS) {
      const base = avg(byPhase.follicular.map((l) => sym(l)[k]));
      for (const p of ['menstrual', 'luteal'] as Phase[]) {
        if (byPhase[p].length < 2) continue;
        const d = avg(byPhase[p].map((l) => sym(l)[k])) - base;
        if (d >= 1.2 && (!peak || d > peak.diff)) peak = { key: k, phase: p, diff: d };
      }
    }
  }
  if (peak) {
    insights.push({
      kind: 'pattern',
      title: hi ? 'आपके चक्र का पैटर्न' : 'Your cycle pattern',
      text: hi
        ? `आपकी ${label(peak.key, lang)} ${PHASE_HI[peak.phase]} में बाकी दिनों से लगभग ${r1(peak.diff)} अंक ज़्यादा रहती है।`
        : `Your ${label(peak.key, lang)} runs about ${r1(peak.diff)} points higher during ${PHASE_EN[peak.phase]} than the rest of your cycle.`,
      tone: 'info',
    });
  }

  // 2. Flare-up prediction
  if (prediction.daysUntilNextPeriod !== null && prediction.daysUntilNextPeriod >= 0 && prediction.daysUntilNextPeriod <= 5) {
    const what = peak ? label(peak.key, lang) : hi ? 'ऐंठन या मूड बदलाव' : 'cramps or mood changes';
    insights.push({
      kind: 'prediction',
      title: hi ? 'आने वाले दिनों का अनुमान' : 'Heads-up for the next few days',
      text: hi
        ? `आपका पीरियड लगभग ${prediction.daysUntilNextPeriod} दिन में आ सकता है। ${what} बढ़ सकती है — पैड, गर्म पानी की बोतल तैयार रखें और नमक-चीनी कम करें।`
        : `Your period is expected in about ${prediction.daysUntilNextPeriod} day(s). ${what[0].toUpperCase() + what.slice(1)} may rise — keep pads and a hot-water bottle ready and go easy on salt and sugar.`,
      tone: 'warning',
    });
  } else if (prediction.lateByDays >= 7) {
    insights.push({
      kind: 'alert',
      title: hi ? 'पीरियड देर से' : 'Period is late',
      text: hi
        ? `आपका पीरियड अनुमान से ${prediction.lateByDays} दिन देर है। तनाव, बीमारी, थायरॉइड, PCOS या गर्भावस्था कारण हो सकते हैं। ज़रूरत हो तो प्रेगनेंसी टेस्ट करें या डॉक्टर से मिलें।`
        : `Your period is ${prediction.lateByDays} days later than predicted. Stress, illness, thyroid, PCOS or pregnancy can cause this — take a pregnancy test if relevant, or check in with a doctor.`,
      tone: 'warning',
    });
  }

  // 3. Sleep → next-day fatigue correlation (ported from the original prototype, now next-day aware)
  const byDate = new Map(logs.map((l) => [iso(l.date), l]));
  const poor: number[] = [];
  const good: number[] = [];
  for (const l of inWindow) {
    const next = byDate.get(iso(addDays(l.date, 1))) ?? l;
    const f = sym(next).fatigue;
    const badSleep = (l.sleepHours !== null && l.sleepHours < 6) || (l.sleepQuality !== null && l.sleepQuality <= 2) || sym(l).night_sweats >= 3;
    const goodSleep = (l.sleepHours !== null && l.sleepHours >= 7) || (l.sleepQuality !== null && l.sleepQuality >= 4);
    if (badSleep) poor.push(f);
    else if (goodSleep) good.push(f);
  }
  if (poor.length >= 2 && good.length >= 2) {
    const pf = avg(poor);
    const gf = avg(good);
    if (pf > gf + 0.4) {
      const pct = Math.round(((pf - gf) / Math.max(gf, 1)) * 100);
      insights.push({
        kind: 'correlation',
        title: hi ? 'नींद और थकान' : 'Sleep & energy link',
        text: hi
          ? `कम नींद वाली रातों के बाद आपकी थकान लगभग ${pct}% ज़्यादा रहती है। सोने का नियमित समय और शाम को ठंडक भरी दिनचर्या मदद कर सकती है।`
          : `After nights of poor sleep, your fatigue is about ${pct}% higher the next day. A regular bedtime and a cool, screen-free evening routine can help.`,
        tone: 'info',
      });
    }
  }

  // 4. Mood trend — last 7 days vs previous 7
  const last7 = logs.filter((l) => diffDays(t, l.date) < 7 && diffDays(t, l.date) >= 0 && l.mood !== null).map((l) => l.mood as number);
  const prev7 = logs.filter((l) => diffDays(t, l.date) >= 7 && diffDays(t, l.date) < 14 && l.mood !== null).map((l) => l.mood as number);
  if (last7.length >= 3 && prev7.length >= 3) {
    const d = avg(last7) - avg(prev7);
    if (Math.abs(d) >= 0.6) {
      insights.push({
        kind: 'trend',
        title: hi ? 'मूड का रुझान' : 'Mood trend',
        text:
          d > 0
            ? hi ? 'इस हफ़्ते आपका मूड पिछले हफ़्ते से बेहतर रहा है। जो कर रही हैं, जारी रखें! 🌼' : 'Your mood this week is noticeably better than last week. Whatever you\'re doing — keep it up! 🌼'
            : hi ? 'इस हफ़्ते मूड थोड़ा कम रहा है। ख़ुद के प्रति नरम रहें — Wellness में एक छोटा माइंडफ़ुलनेस अभ्यास आज़माएँ।' : 'Your mood has dipped this week. Be gentle with yourself — a short mindfulness practice in Wellness might help.',
        tone: d > 0 ? 'positive' : 'info',
      });
    }
  }

  // 5. Cycle regularity alerts
  if (prediction.flags.includes('LONG_CYCLES') || prediction.flags.includes('MISSED_3_MONTHS')) {
    insights.push({
      kind: 'alert',
      title: hi ? 'लंबे या छूटे चक्र' : 'Long or missed cycles',
      text: hi
        ? 'आपके चक्र बार-बार 35 दिन से लंबे रहे हैं या पीरियड छूटे हैं। यह PCOS या थायरॉइड जैसी इलाज योग्य स्थितियों का संकेत हो सकता है — स्त्री रोग विशेषज्ञ से जाँच कराएँ।'
        : 'Your cycles have repeatedly been longer than 35 days or periods were missed. This can point to treatable conditions like PCOS or thyroid issues — worth a check with a gynaecologist.',
      tone: 'warning',
    });
  }
  if (prediction.flags.includes('LONG_PERIODS')) {
    insights.push({
      kind: 'alert',
      title: hi ? 'लंबे पीरियड' : 'Long periods',
      text: hi ? 'आपके कुछ पीरियड 7 दिन से ज़्यादा चले हैं। इससे एनीमिया हो सकता है — डॉक्टर से हीमोग्लोबिन जाँच के बारे में पूछें।' : 'Some of your periods lasted more than 7 days. This can lead to anaemia — ask a doctor about a haemoglobin check.',
      tone: 'warning',
    });
  }
  if (painAvg !== null && painAvg >= 7) {
    insights.push({
      kind: 'alert',
      title: hi ? 'तेज़ दर्द' : 'Severe pain',
      text: hi ? 'आप लगातार तेज़ दर्द (7/10 या ज़्यादा) दर्ज कर रही हैं। तेज़ दर्द सामान्य नहीं है — एंडोमेट्रियोसिस या फ़ाइब्रॉइड की जाँच के लिए डॉक्टर से मिलें।' : 'You\'re regularly logging severe pain (7/10 or more). Severe pain isn\'t normal — please see a doctor to check for endometriosis or fibroids.',
      tone: 'warning',
    });
  }

  if (streak >= 3) {
    insights.push({
      kind: 'streak',
      title: hi ? `${streak} दिन की लगातार ट्रैकिंग!` : `${streak}-day logging streak!`,
      text: hi ? 'लगातार दर्ज करने से पैटर्न और सटीक बनते हैं। शाबाश! 💪' : 'Consistent logging makes your patterns and predictions sharper. Well done! 💪',
      tone: 'positive',
    });
  }

  const tip = topSymptoms[0] && SYMPTOM_TIPS[topSymptoms[0].key] && topSymptoms[0].avg >= 2
    ? SYMPTOM_TIPS[topSymptoms[0].key]![lang]
    : hi
      ? 'आज 8 गिलास पानी पिएँ, 10 मिनट टहलें, और 5 मिनट गहरी पेट से साँस लें — छोटे कदम, बड़ा असर। 🌸'
      : 'Drink 8 glasses of water, take a 10-minute walk, and do 5 minutes of deep belly breathing today — small steps, big difference. 🌸';

  return {
    totalLogs: logs.length,
    streak,
    window: windowDays,
    averages,
    topSymptoms,
    moodAvg,
    energyAvg,
    sleepAvg,
    painAvg,
    burdenChangePct,
    severity,
    phaseAverages,
    insights,
    tip,
  };
}
