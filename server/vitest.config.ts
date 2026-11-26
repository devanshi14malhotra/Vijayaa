import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    env: { NODE_ENV: 'test', GROQ_API_KEY_1: '', GROQ_API_KEY_2: '', GEMINI_API_KEY: '' },
  },
});
