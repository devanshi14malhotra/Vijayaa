import { ProviderError, type ProviderCall } from '../types.js';

/** Google Gemini — REST generateContent. */
export const callGemini: ProviderCall = async (key, model, req, signal) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: req.system }] },
      contents: req.messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        temperature: req.temperature ?? 0.6,
        maxOutputTokens: req.maxTokens ?? 700,
        ...(req.json ? { responseMimeType: 'application/json' } : {}),
      },
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const ra = res.headers.get('retry-after');
    throw new ProviderError(`Gemini ${res.status}: ${body.slice(0, 200)}`, res.status, ra ? Number(ra) * 1000 : null);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    promptFeedback?: { blockReason?: string };
  };
  if (data.promptFeedback?.blockReason) throw new ProviderError(`Gemini blocked: ${data.promptFeedback.blockReason}`, 400);
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
  if (!text) throw new ProviderError('Gemini returned an empty response', 502);
  return text;
};
