import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Bookmark, Sparkles, ArrowRight } from 'lucide-react';
import { DynIcon } from '../../components/DynIcon';
import { api, qs } from '../../lib/api';
import { useApp, usePick, useT } from '../../store/app';
import { Card, PageHeader, Spinner } from '../../components/ui';

interface Mod { id: string; slug: string; titleEn: string; titleHi: string; descEn: string; descHi: string; icon: string; color: string; stages: string[]; articleCount: number; completed: number }
interface Art { slug: string; titleEn: string; titleHi: string; summaryEn: string; summaryHi: string; readMins: number; module: { titleEn: string; titleHi: string; color: string } }

export const ModuleIcon = DynIcon;

export default function Learn() {
  const t = useT();
  const pick = usePick();
  const { user } = useApp();
  const [q, setQ] = useState('');
  const mods = useQuery({ queryKey: ['modules'], queryFn: () => api.get<{ modules: Mod[] }>('/content/modules') });
  const search = useQuery({ queryKey: ['search', q], queryFn: () => api.get<{ articles: Art[] }>(`/content/articles${qs({ q })}`), enabled: q.trim().length >= 2 });
  const learning = useQuery({ queryKey: ['learning'], queryFn: () => api.get<{ bookmarks: { article: { slug: string; titleEn: string; titleHi: string; readMins: number } }[]; progress: unknown[] }>('/content/learning'), enabled: !!user });
  const stage = user?.profile?.lifeStage;
  const list = mods.data?.modules ?? [];
  const forYou = stage ? list.filter((m) => m.stages.includes(stage)) : list;
  const others = stage ? list.filter((m) => !m.stages.includes(stage)) : [];
  const totalDone = list.reduce((a, m) => a + m.completed, 0);
  const total = list.reduce((a, m) => a + m.articleCount, 0);

  const grid = (ms: Mod[]) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {ms.map((m) => (
        <Link key={m.slug} to={`/learn/${m.slug}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
          <div className="flex items-start justify-between">
            <div className="grid size-12 place-items-center rounded-2xl text-white" style={{ background: m.color }}>
              <ModuleIcon name={m.icon} className="size-6" />
            </div>
            {m.completed > 0 && (
              <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-700">
                {m.completed}/{m.articleCount} ✓
              </span>
            )}
          </div>
          <div className="mt-3 font-display text-xl font-bold leading-snug">{pick(m, 'title')}</div>
          <p className="mt-1 flex-1 text-sm text-muted">{pick(m, 'desc')}</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-sand">
            <div className="h-full rounded-full transition-all" style={{ width: `${m.articleCount ? (m.completed / m.articleCount) * 100 : 0}%`, background: m.color }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs font-bold text-muted">
            <span>{m.articleCount} {t('lessons', 'पाठ')}</span>
            <ArrowRight className="size-4 text-teal-700 transition group-hover:translate-x-0.5" />
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <div>
      <PageHeader
        eyebrow={t('Learn', 'सीखें')}
        title={t('Know your body, without shame', 'अपने शरीर को जानें, बिना शर्म')}
        subtitle={t('Short, doctor-reviewed lessons in simple Hindi and English — from first periods to menopause.', 'डॉक्टर द्वारा जाँचे छोटे पाठ, आसान हिंदी और अंग्रेज़ी में — पहले पीरियड से मेनोपॉज़ तक।')}
      />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input className="field pl-10" placeholder={t('Search: PCOS, cramps, menstrual cup, hot flashes…', 'खोजें: PCOS, ऐंठन, मेंस्ट्रुअल कप, हॉट फ़्लैश…')} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <Link to="/learn/myths" className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-saffron-400 px-5 font-bold text-ink hover:bg-saffron-500">
          <Sparkles className="size-4" /> {t('Myth vs Fact', 'मिथक बनाम तथ्य')}
        </Link>
      </div>

      {q.trim().length >= 2 ? (
        <div className="space-y-2">
          {search.isLoading && <Spinner />}
          {search.data?.articles.length === 0 && <p className="text-muted">{t('No lessons found. Try asking Sakhi instead!', 'कोई पाठ नहीं मिला। सखी से पूछकर देखें!')}</p>}
          {search.data?.articles.map((a) => (
            <Link key={a.slug} to={`/learn/article/${a.slug}`} className="card flex items-center gap-4 p-4 hover:shadow-lift">
              <span className="h-10 w-1.5 rounded-full" style={{ background: a.module.color }} />
              <div className="flex-1">
                <div className="font-bold">{pick(a, 'title')}</div>
                <div className="text-sm text-muted">{pick(a.module, 'title')} · {a.readMins} {t('min', 'मिनट')}</div>
              </div>
              <ArrowRight className="size-4 text-teal-700" />
            </Link>
          ))}
        </div>
      ) : mods.isLoading ? (
        <Spinner />
      ) : (
        <div className="space-y-10">
          {user && total > 0 && (
            <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex-1">
                <div className="font-bold">{t('Your learning', 'आपकी पढ़ाई')}</div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sand">
                  <div className="h-full rounded-full bg-teal-600" style={{ width: `${(totalDone / total) * 100}%` }} />
                </div>
                <div className="mt-1 text-sm text-muted">{totalDone} / {total} {t('lessons completed', 'पाठ पूरे')}</div>
              </div>
              {(learning.data?.bookmarks.length ?? 0) > 0 && (
                <div className="sm:w-80">
                  <div className="mb-1 flex items-center gap-1.5 text-sm font-bold"><Bookmark className="size-4 text-saffron-600" /> {t('Saved', 'सहेजे गए')}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {learning.data!.bookmarks.slice(0, 4).map((b) => (
                      <Link key={b.article.slug} to={`/learn/article/${b.article.slug}`} className="chip !text-xs">{pick(b.article, 'title')}</Link>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}
          <section>
            {stage && <h2 className="mb-4 text-2xl font-bold">{t('For your stage', 'आपके पड़ाव के लिए')}</h2>}
            {grid(forYou)}
          </section>
          {others.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-bold">{t('Explore more', 'और जानें')}</h2>
              {grid(others)}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
