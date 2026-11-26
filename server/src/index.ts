import http from 'node:http';
import { createApp } from './app.js';
import { env } from './lib/env.js';
import { initRealtime } from './lib/realtime.js';
import { prisma } from './lib/prisma.js';
import { getKeyPool } from './ai/ai.service.js';

const app = createApp();
const server = http.createServer(app);
initRealtime(server);

server.listen(env.PORT, () => {
  const keys = getKeyPool().slots.map((s) => s.id);
  console.log(`\n  🌸 Vijayaa API running on http://localhost:${env.PORT}`);
  console.log(`  AI providers: ${keys.length ? keys.join(' → ') + ' → rules' : 'none configured (rule-based fallback only)'}\n`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
