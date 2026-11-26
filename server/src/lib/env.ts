import 'dotenv/config';

function req(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (v === undefined) throw new Error(`Missing required env var ${name}`);
  return v;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL: req('DATABASE_URL', 'mysql://root:root@localhost:3306/vijayaa'),
  JWT_SECRET: req('JWT_SECRET', 'dev-only-change-me-vijayaa-secret'),
  CLIENT_URL: process.env.CLIENT_URL ?? 'http://localhost:5173',
  GROQ_KEYS: [process.env.GROQ_API_KEY_1, process.env.GROQ_API_KEY_2].filter((k): k is string => !!k && k.trim().length > 0),
  GEMINI_KEYS: [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2].filter((k): k is string => !!k && k.trim().length > 0),
  GROQ_MODEL: process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile',
  GEMINI_MODEL: process.env.GEMINI_MODEL ?? 'gemini-2.0-flash',
  AI_TIMEOUT_MS: Number(process.env.AI_TIMEOUT_MS ?? 20000),
  get isProd() {
    return this.NODE_ENV === 'production';
  },
};
