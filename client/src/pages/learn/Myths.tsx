import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, RotateCcw, Share2, X, Check } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { useApp, usePick, useT } from '../../store/app';
import { Button, PageHeader, Spinner, toast } from '../../components/ui';

interface Myth { id: string; mythEn: string; mythHi: string; factEn: string; factHi: string; category: string }

export default function Myths() {
  const t = useT();
  const pick = usePick();
  const lang = useApp((s) => s.lang);
  const q = useQuery({ queryKey: ['myths'], queryFn: () => api.get<{ myths: Myth[] }>('/content/myths') });
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cat, setCat] = useState('All');
  const startX = useRef<number | null>(null);

  if (q.isLoading) return <Spinner />;
  const all = q.data?.myths ?? [];
  const cats = ['All', ...new Set(all.map((m) => m.category))];
  const list = cat === 'All' ? all : all.filter((m) => m.category === cat);
  const m = list[i % Math.max(1, list.length)];
  const go = (d: number) => {
    setFlipped(false);
    setI((x) => (x + d + list.length) % list.length);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow={t('Myth vs Fact', 'मिथक बनाम तथ्य')} title={t('Let\'s bust some myths', 'आइए कुछ मिथक तोड़ें')} subtitle={t('Tap the card to reveal the truth. Swipe or use the arrows for the next one.', 'सच जानने के लिए कार्ड पर टैप करें। अगले के लिए स्वाइप करें या तीर दबाएँ।')} />
      <div className="mb-5 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} onClick={() => { setCat(c); setI(0); setFlipped(false); }} className={clsx('chip', cat === c && 'chip-on')}>
            {c === 'All' ? t('All', 'सभी') : c}
          </button>
        ))}
      </div>
      {m && (
        <>
          <div
            className="relative h-[22rem] cursor-pointer select-none [perspective:1200px]"
            onClick={() => setFlipped((f) => !f)}
            onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (startX.current === null) return;
              const dx = e.changedTouches[0].clientX - startX.current;
              if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
              startX.current = null;
            }}
            role="button"
            aria-label={t('Flip card', 'कार्ड पलटें')}
          >
            <div className={clsx('absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d]', flipped && '[transform:rotateY(180deg)]')}>
              <div className="absolute inset-0 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-rose-500 to-rose-600 p-7 text-white shadow-lift [backface-visibility:hidden]">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-rose-100"><X className="size-5" /> {t('Myth', 'मिथक')}</div>
                <p className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl">“{pick(m, 'myth')}”</p>
                <div className="text-sm font-semibold text-rose-100">{t('Tap to see the fact →', 'तथ्य देखने के लिए टैप करें →')}</div>
              </div>
              <div className="absolute inset-0 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-teal-600 to-teal-800 p-7 text-white shadow-lift [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-teal-100"><Check className="size-5" /> {t('Fact', 'तथ्य')}</div>
                <p className="text-xl font-semibold leading-relaxed sm:text-2xl">{pick(m, 'fact')}</p>
                <div className="text-sm font-semibold text-teal-100">{m.category}</div>
              </div>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <Button variant="secondary" onClick={() => go(-1)} icon={<ArrowLeft className="size-4" />}>{t('Back', 'पीछे')}</Button>
            <span className="text-sm font-bold text-muted">{(i % list.length) + 1} / {list.length}</span>
            <Button onClick={() => go(1)} icon={<ArrowRight className="size-4" />}>{t('Next', 'अगला')}</Button>
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <Button size="sm" variant="ghost" icon={<RotateCcw className="size-4" />} onClick={() => setFlipped((f) => !f)}>{t('Flip', 'पलटें')}</Button>
            <Button
              size="sm"
              variant="ghost"
              icon={<Share2 className="size-4" />}
              onClick={async () => {
                const text = lang === 'hi' ? `❌ मिथक: ${m.mythHi}\n✅ तथ्य: ${m.factHi}\n\n— विजया` : `❌ Myth: ${m.mythEn}\n✅ Fact: ${m.factEn}\n\n— Vijayaa`;
                if (navigator.share) await navigator.share({ text, url: window.location.origin + '/learn/myths' }).catch(() => {});
                else {
                  await navigator.clipboard.writeText(text);
                  toast.success(t('Copied — paste it on WhatsApp!', 'कॉपी हुआ — व्हाट्सऐप पर भेजें!'));
                }
              }}
            >
              {t('Share this fact', 'यह तथ्य साझा करें')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
