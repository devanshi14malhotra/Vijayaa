import { ProviderError, type ProviderCall } from '../types.js';

function retryAfter(h: Headers): number | null {
  const v = h.get('retry-after');
  if (!v) return null;
  const s = Number(v);
  return Number.isFinite(s) ? s * 1000 : null;
}

/** Groq — OpenAI-compatible chat completions endpoint. */
export const callGroq: ProviderCall = async (key, model, req, signal) => {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: req.temperature ?? 0.6,
      max_tokens: req.maxTokens ?? 700,
      messages: [{ role: 'system', content: req.system }, ...req.messages],
      ...(req.json ? { response_format: { type: 'json_object' } } : {}),
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new ProviderError(`Groq ${res.status}: ${body.slice(0, 200)}`, res.status, retryAfter(res.headers));
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new ProviderError('Groq returned an empty response', 502);
  return text;
};
