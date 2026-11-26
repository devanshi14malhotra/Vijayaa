import crypto from 'node:crypto';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function shortCode(len = 5): string {
  const bytes = crypto.randomBytes(len);
  let s = '';
  for (let i = 0; i < len; i++) s += ALPHA[bytes[i] % ALPHA.length];
  return s;
}

const ADJ = ['Brave', 'Calm', 'Gentle', 'Bright', 'Kind', 'Strong', 'Wise', 'Radiant', 'Hopeful', 'Steady', 'Joyful', 'Golden', 'Quiet', 'Warm', 'Bold'];
const NOUN = ['Lotus', 'Marigold', 'Neem', 'Tulsi', 'Peacock', 'Mango', 'River', 'Jasmine', 'Banyan', 'Koel', 'Moon', 'Saffron', 'Sparrow', 'Champa', 'Monsoon'];
export function randomAlias(): string {
  const a = ADJ[crypto.randomInt(ADJ.length)];
  const n = NOUN[crypto.randomInt(NOUN.length)];
  return `${a}${n}${crypto.randomInt(10, 999)}`;
}

const COLORS = ['#0F766E', '#C2410C', '#BE185D', '#7C3AED', '#0369A1', '#B45309', '#15803D', '#9D174D'];
export function randomColor(): string {
  return COLORS[crypto.randomInt(COLORS.length)];
}
