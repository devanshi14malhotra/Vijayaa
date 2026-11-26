import type { Prediction } from '../lib/types';
import { PHASE_INFO, daysBetween } from '../lib/constants';
import { useApp, useT } from '../store/app';

/** Circular cycle visual: period, fertile window, ovulation and PMS arcs, with a marker for today. */
export function CycleRing({ p, size = 220 }: { p: Prediction; size?: number }) {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const len = Math.max(p.avgCycleLength, p.currentCycleDay ?? 0, 21);
  const r = size / 2 - 16;
  const c = size / 2;
  const toXY = (day: number) => {
    const a = ((day - 1) / len) * Math.PI * 2 - Math.PI / 2;
    return [c + r * Math.cos(a), c + r * Math.sin(a)];
  };
  const arc = (from: number, to: number, color: string, w = 14) => {
    const f = Math.max(1, from);
    const tt = Math.min(len + 1, to + 1);
    if (tt <= f) return null;
    const [x1, y1] = toXY(f);
    const [x2, y2] = toXY(tt - 0.001);
    const large = (tt - f) / len > 0.5 ? 1 : 0;
    return <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />;
  };

  const start = p.lastPeriodStart;
  const dayOf = (iso: string | null | undefined) => (start && iso ? daysBetween(iso, start) + 1 : null);
  const fertileS = dayOf(p.fertileWindow?.start);
  const fertileE = dayOf(p.fertileWindow?.end);
  const ov = dayOf(p.ovulationDate);
  const pmsS = dayOf(p.pmsWindow?.start);
  const pmsE = dayOf(p.pmsWindow?.end);
  const today = p.currentCycleDay;
  const phase = PHASE_INFO[p.phase] ?? PHASE_INFO.unknown;

  let center: { big: string; small: string };
  if (!p.hasData) center = { big: '—', small: t('Log your period', 'पीरियड दर्ज करें') };
  else if (p.onPeriodNow) center = { big: t(`Day ${today}`, `दिन ${today}`), small: t('of your period', 'पीरियड का') };
  else if (p.lateByDays > 0) center = { big: t(`${p.lateByDays}d`, `${p.lateByDays} दिन`), small: t('late', 'देरी') };
  else if (p.daysUntilNextPeriod !== null) center = { big: String(p.daysUntilNextPeriod), small: t('days to period', 'दिन बाकी पीरियड में') };
  else center = { big: String(today ?? '—'), small: t('cycle day', 'चक्र दिन') };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${center.big} ${center.small}`}>
        <circle cx={c} cy={c} r={r} stroke="#F3EBE0" strokeWidth={14} fill="none" />
        {p.hasData && (
          <>
            {arc(1, p.avgPeriodLength, '#DB2777')}
            {fertileS && fertileE && arc(fertileS, fertileE, '#A3D4CC')}
            {ov && arc(ov, ov, '#E8941F', 16)}
            {pmsS && pmsE && arc(pmsS, pmsE, '#D9C9F5')}
            {today && today <= len && (() => {
              const [x, y] = toXY(today + 0.5);
              return (
                <g>
                  <circle cx={x} cy={y} r={11} fill="#fff" stroke={phase.color} strokeWidth={4} />
                  <circle cx={x} cy={y} r={4} fill={phase.color} />
                </g>
              );
            })()}
          </>
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="font-display text-4xl font-extrabold leading-none" style={{ color: phase.color }}>
          {center.big}
        </div>
        <div className="mt-1 max-w-[60%] text-xs font-semibold text-muted">{center.small}</div>
        {p.hasData && (
          <div className="mt-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white" style={{ background: phase.color }}>
            {phase[lang]}
          </div>
        )}
      </div>
    </div>
  );
}

export function RingLegend() {
  const t = useT();
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted">
      <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-rose-500" />{t('Period', 'पीरियड')}</span>
      <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-teal-200" />{t('Fertile', 'फ़र्टाइल')}</span>
      <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-saffron-500" />{t('Ovulation', 'ओव्यूलेशन')}</span>
      <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: '#D9C9F5' }} />{t('PMS', 'PMS')}</span>
    </div>
  );
}
