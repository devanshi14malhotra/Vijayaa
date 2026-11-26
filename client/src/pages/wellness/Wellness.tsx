import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Wind, Palette, Clock, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { api, qs } from '../../lib/api';
import { usePick, useT } from '../../store/app';
import { PageHeader, Spinner } from '../../components/ui';
import { DynIcon } from '../../components/DynIcon';

interface Exercise { id: string; slug: string; kind: string; titleEn: string; titleHi: string; descEn: string; descHi: string; durationMin: number; forTags: string[]; icon: string; color: string }

export default function Wellness() {
  const t = useT();
  const pick = usePick();
  const [params, setParams] = useSearchParams();
  const kind = params.get('kind') ?? '';
  const forTag = params.get('for') ?? '';
  const q = useQuery({ queryKey: ['exercises', kind, forTag], queryFn: () => api.get<{ exercises: Exercise[] }>(`/content/exercises${qs({ kind, for: forTag })}`) });

  const kinds = [
    { id: '', label: t('All', 'सभी') },
    { id: 'YOGA', label: t('Yoga', 'योग') },
    { id: 'MOVEMENT', label: t('Movement', 'व्यायाम') },
    { id: 'BREATHING', label: t('Breathing', 'साँस') },
    { id: 'MINDFULNESS', label: t('Mindfulness', 'माइंडफ़ुलनेस') },
    { id: 'CBT', label: t('CBT tools', 'CBT टूल') },
    { id: 'GROUNDING', label: t('Grounding', 'ग्राउंडिंग') },
    { id: 'JOURNALING', label: t('Journaling', 'डायरी') },
  ];
  const needs = [
    { id: 'CRAMPS', label: t('🌀 Cramps', '🌀 ऐंठन') },
    { id: 'PCOS', label: 'PCOS' },
    { id: 'ANXIETY', label: t('😟 Anxiety', '😟 घबराहट') },
    { id: 'SLEEP', label: t('🌙 Sleep', '🌙 नींद') },
    { id: 'HOT_FLASH', label: t('🔥 Hot flashes', '🔥 हॉट फ़्लैश') },
    { id: 'MOOD', label: t('🌧️ Low mood', '🌧️ उदासी') },
    { id: 'BACK_PAIN', label: t('🔙 Back pain', '🔙 कमर दर्द') },
    { id: 'MENOPAUSE', label: t('🌞 Menopause', '🌞 मेनोपॉज़') },
  ];
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    setParams(p, { replace: true });
  };

  return (
    <div>
      <PageHeader eyebrow={t('Wellness', 'वेलनेस')} title={t('Care for body & mind', 'तन और मन की देखभाल')} subtitle={t('Gentle yoga, breathing, CBT tools and mindfulness — made for cramps, PCOS, PMS, anxiety and menopause.', 'हल्का योग, साँस, CBT टूल और माइंडफ़ुलनेस — ऐंठन, PCOS, PMS, घबराहट और मेनोपॉज़ के लिए।')} />

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <Link to="/wellness/relief" className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 to-teal-800 p-6 text-white shadow-soft">
          <Wind className="size-8 text-saffron-300" />
          <div className="mt-3 font-display text-2xl font-bold text-white">{t('Quick Relief', 'तुरंत राहत')}</div>
          <p className="mt-1 text-teal-100">{t('2-minute breathing, grounding and a heat-pad timer for right now.', 'अभी के लिए 2 मिनट की साँस, ग्राउंडिंग और सिकाई टाइमर।')}</p>
          <ArrowRight className="absolute bottom-6 right-6 size-6 transition group-hover:translate-x-1" />
        </Link>
        <Link to="/wellness/create" className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-500 to-saffron-500 p-6 text-white shadow-soft">
          <Palette className="size-8 text-white" />
          <div className="mt-3 font-display text-2xl font-bold text-white">{t('Creative Space', 'रचनात्मक कोना')}</div>
          <p className="mt-1 text-rose-50">{t('Draw, doodle or write freely — expression is healing.', 'चित्र बनाएँ, लिखें — अभिव्यक्ति भी इलाज है।')}</p>
          <ArrowRight className="absolute bottom-6 right-6 size-6 transition group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {kinds.map((k) => (
          <button key={k.id} onClick={() => set('kind', k.id)} className={clsx('chip', kind === k.id && 'chip-on')}>{k.label}</button>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-muted">{t('I need help with:', 'मुझे मदद चाहिए:')}</span>
        {needs.map((n) => (
          <button key={n.id} onClick={() => set('for', forTag === n.id ? '' : n.id)} className={clsx('rounded-full px-3 py-1 text-sm font-bold transition', forTag === n.id ? 'bg-saffron-400 text-ink' : 'bg-saffron-50 text-saffron-600 hover:bg-saffron-100')}>{n.label}</button>
        ))}
      </div>

      {q.isLoading ? (
        <Spinner />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {q.data?.exercises.map((e) => (
            <Link key={e.slug} to={`/exercises/${e.slug}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex items-center justify-between">
                <div className="grid size-12 place-items-center rounded-2xl text-white" style={{ background: e.color }}>
                  <DynIcon name={e.icon} className="size-6" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-xs font-bold text-muted"><Clock className="size-3.5" />{e.durationMin} {t('min', 'मिनट')}</span>
              </div>
              <div className="mt-3 font-display text-lg font-bold">{pick(e, 'title')}</div>
              <p className="mt-1 flex-1 text-sm text-muted">{pick(e, 'desc')}</p>
              <div className="mt-3 text-xs font-bold uppercase tracking-wider text-teal-700">{kinds.find((k) => k.id === e.kind)?.label}</div>
            </Link>
          ))}
          {q.data?.exercises.length === 0 && <p className="text-muted">{t('No exercises match — try another filter.', 'कोई व्यायाम मेल नहीं खाता — दूसरा फ़िल्टर आज़माएँ।')}</p>}
        </div>
      )}
    </div>
  );
}
