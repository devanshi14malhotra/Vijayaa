import { Link } from 'react-router-dom';
import { useT } from '../store/app';

export function LotusMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="#0F5E5A" />
      <path d="M32 14c5 6 7 12 7 18s-3 12-7 16c-4-4-7-10-7-16s2-12 7-18z" fill="#F5B841" stroke="#FFF8F0" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M20 26c6 1 10 5 12 10 1 4 0 8-1 12-6-1-11-4-13-9-2-4-1-9 2-13z" fill="#E8853D" stroke="#FFF8F0" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M44 26c-6 1-10 5-12 10-1 4 0 8 1 12 6-1 11-4 13-9 2-4 1-9-2-13z" fill="#E8853D" stroke="#FFF8F0" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M16 50h32" stroke="#FFF8F0" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ to = '/' }: { to?: string }) {
  const t = useT();
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="Vijayaa home">
      <LotusMark />
      <span className="leading-none">
        <span className="block font-display text-[1.45rem] font-extrabold tracking-tight text-teal-800">{t('Vijayaa', 'विजया')}</span>
        <span className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-saffron-600 sm:block">{t('Victory through care', 'देखभाल से विजय')}</span>
      </span>
    </Link>
  );
}
