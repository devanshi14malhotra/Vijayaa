import { prisma } from '../lib/prisma.js';
import { wordlistScreen, type ScreenResult } from '../services/moderation.js';
import { AllProvidersFailed, keyPool, type KeyPool } from './keyPool.js';
import { isRedFlag, lexiconSentiment, ruleReply, detectLang, type Lang } from './ruleEngine.js';
import type { ChatMsg, CompletionRequest } from './types.js';

export type AiTask = 'chat' | 'mood' | 'report' | 'moderation' | 'insight';

let pool: KeyPool = keyPool;
/** Test hook to inject a pool with mocked providers. */
export function setKeyPool(p: KeyPool) {
  pool = p;
}
export function getKeyPool() {
  return pool;
}

async function record(provider: string, task: AiTask, ok: boolean, latencyMs: number, error?: string) {
  try {
    await prisma.aiUsage.create({ data: { provider, task, ok, latencyMs, error: error?.slice(0, 500) } });
  } catch {
    /* usage logging must never break a request */
  }
}

/** Runs a completion through the rotating key pool. Returns null when every provider fails. */
export async function complete(task: AiTask, req: CompletionRequest): Promise<{ text: string; provider: string } | null> {
  if (pool.size === 0) return null;
  try {
    const r = await pool.complete(req);
    void record(r.provider, task, true, r.latencyMs);
    return { text: r.text, provider: r.provider };
  } catch (err) {
    const msg = err instanceof AllProvidersFailed ? err.errors.join(' | ') : String(err);
    void record('pool', task, false, 0, msg);
    return null;
  }
}

function extractJson<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      return JSON.parse(m[0]) as T;
    } catch {
      return null;
    }
  }
}

// ─────────────────────────── Companion chat ───────────────────────────

export interface ChatContext {
  name: string;
  language: Lang;
  lifeStage?: string | null;
  conditions?: string[];
  areaType?: string | null;
  age?: number | null;
  cycleSummary?: string | null;
}

const STAGE_TEXT: Record<string, string> = {
  PRE_MENARCHE: 'a young girl whose first period has not started yet (speak simply, warmly, age-appropriately; no sexual content beyond basic body education)',
  MENSTRUATING: 'a menstruating person',
  TRYING_TO_CONCEIVE: 'someone trying to conceive',
  PREGNANT_POSTPARTUM: 'someone pregnant or postpartum',
  PERIMENOPAUSE: 'a woman in perimenopause',
  MENOPAUSE: 'a woman who has reached menopause',
  SUPPORTER: 'a supporter (parent, partner, brother, teacher) learning how to help women and girls',
};

export function sakhiSystemPrompt(ctx: ChatContext): string {
  const stage = STAGE_TEXT[ctx.lifeStage ?? ''] ?? 'a user';
  const lang =
    ctx.language === 'hi'
      ? 'Reply in simple, warm Hindi (Devanagari script). Use common words; English medical terms may be added in brackets.'
      : 'Reply in clear, simple English. If the user writes in Hindi or Hinglish, reply in the same style.';
  return [
    'You are Sakhi ("friend"), the AI companion inside Vijayaa, a menstrual and reproductive health platform for India covering every life stage: first period, menstruation, PCOS, endometriosis, fertility, pregnancy, perimenopause, menopause, and supporters (men, parents).',
    `You are talking with ${ctx.name}, ${stage}${ctx.age ? `, age ${ctx.age}` : ''}.`,
    ctx.conditions?.length ? `Known conditions: ${ctx.conditions.join(', ')}.` : '',
    ctx.areaType === 'RURAL'
      ? 'They live in a rural area: prefer free/government options (PHC, ASHA didi, Jan Aushadhi ₹1 pads, Menstrual Hygiene Scheme), low-cost home remedies, and short answers that work on slow internet.'
      : '',
    ctx.cycleSummary ? `Their recent tracker data: ${ctx.cycleSummary}` : '',
    lang,
    'Rules:',
    '1. Be warm, non-judgemental and stigma-free. Normalise periods and menopause as biology, never impurity.',
    '2. Give evidence-based, culturally relevant guidance (Indian foods, home practices that are safe). Debunk myths gently.',
    '3. You are not a doctor. Never diagnose or prescribe dosages beyond standard over-the-counter label advice. Recommend seeing a doctor for persistent, severe, or unusual symptoms.',
    '4. RED FLAGS (very heavy bleeding, fainting, severe pain, bleeding after menopause, pregnancy with bleeding, self-harm thoughts): urge immediate care and give Indian helplines: 112 emergency, 108 ambulance, 104 health, Tele-MANAS 14416 for mental health.',
    '5. Where useful, point to Vijayaa features: Tracker, Exercises, Quick Relief, Learn, Myth vs Fact, Doctors (video consult), Find Care map, Rural Help (ASHA call-back), Community, Request Pads.',
    '6. Keep answers concise: 2-4 short paragraphs or bullet points, ending with one gentle actionable takeaway. Use **bold** for key points (markdown).',
  ]
    .filter(Boolean)
    .join('\n');
}

export interface SakhiReply {
  reply: string;
  provider: string;
  chips: { label: string; link?: string }[];
  urgent: boolean;
}

export async function sakhiChat(ctx: ChatContext, history: ChatMsg[], message: string): Promise<SakhiReply> {
  const urgent = isRedFlag(message);
  const rules = ruleReply(message, ctx.language);
  const lang = detectLang(message, ctx.language);
  const messages: ChatMsg[] = [...history.slice(-12), { role: 'user', content: message }];
  const ai = await complete('chat', {
    system: sakhiSystemPrompt({ ...ctx, language: lang }),
    messages,
    temperature: 0.6,
    maxTokens: 650,
  });
  if (ai) {
    // For red-flag messages, always prepend the curated urgent-care block so helplines are never missed.
    const reply = urgent ? `${rules.reply}\n\n---\n\n${ai.text}` : ai.text;
    return { reply, provider: ai.provider, chips: rules.intent === 'fallback' ? [] : rules.chips, urgent };
  }
  return { reply: rules.reply, provider: 'rules', chips: rules.chips, urgent: rules.urgent };
}

// ─────────────────────────── Journal mood scoring ───────────────────────────

export async function scoreMood(journal: string): Promise<{ score: number; label: string; provider: string }> {
  if (!journal.trim()) return { score: 0, label: 'mixed', provider: 'none' };
  const ai = await complete('mood', {
    system:
      'You score the emotional tone of a short personal health journal entry (may be English, Hindi or Hinglish). Respond ONLY with JSON: {"score": number between -1 and 1, "label": "positive" | "mixed" | "low"}.',
    messages: [{ role: 'user', content: journal.slice(0, 2000) }],
    temperature: 0,
    maxTokens: 60,
    json: true,
  });
  if (ai) {
    const j = extractJson<{ score: number; label: string }>(ai.text);
    if (j && typeof j.score === 'number' && j.score >= -1 && j.score <= 1) {
      const label = ['positive', 'mixed', 'low'].includes(j.label) ? j.label : j.score > 0.3 ? 'positive' : j.score < -0.3 ? 'low' : 'mixed';
      return { score: Math.round(j.score * 100) / 100, label, provider: ai.provider };
    }
  }
  return { ...lexiconSentiment(journal), provider: 'rules' };
}

// ─────────────────────────── Moderation ───────────────────────────

export async function screenContent(text: string): Promise<ScreenResult & { provider: string }> {
  const quick = wordlistScreen(text);
  if (quick.flagged) return { ...quick, provider: 'rules' };
  const ai = await complete('moderation', {
    system:
      'You moderate a safe, supportive women\'s health community in India. Frank discussion of periods, sex education, bodies, pregnancy, contraception, STIs and mental health is ALLOWED and must not be flagged. Flag only: harassment, hate, sexual content involving minors, explicit sexual solicitation, spam/ads, doxxing, or dangerous medical misinformation. Respond ONLY with JSON {"flagged": boolean, "reason": string|null}.',
    messages: [{ role: 'user', content: text.slice(0, 3000) }],
    temperature: 0,
    maxTokens: 80,
    json: true,
  });
  if (ai) {
    const j = extractJson<{ flagged: boolean; reason: string | null }>(ai.text);
    if (j && typeof j.flagged === 'boolean') return { flagged: j.flagged, reason: j.flagged ? j.reason ?? 'flagged' : null, provider: ai.provider };
  }
  return { ...quick, provider: 'rules' };
}

// ─────────────────────────── Report narrative / insight wording ───────────────────────────

export async function narrate(task: 'report' | 'insight', facts: string, language: Lang): Promise<{ text: string; provider: string } | null> {
  const ai = await complete(task, {
    system: [
      task === 'report'
        ? 'Write a short, factual summary (max 120 words) of a patient\'s self-tracked menstrual and symptom data for them to read and share with their doctor. Neutral clinical tone, no diagnosis, note any patterns worth discussing with a doctor.'
        : 'Turn the following computed health-tracking facts into 2 short, warm, encouraging insight sentences for the user. No diagnosis. No new facts.',
      language === 'hi' ? 'Write in simple Hindi (Devanagari).' : 'Write in simple English.',
      'Plain text only, no markdown headings.',
    ].join(' '),
    messages: [{ role: 'user', content: facts }],
    temperature: 0.3,
    maxTokens: 260,
  });
  return ai;
}
