import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Clock, Bookmark } from 'lucide-react';
import { api } from '../../lib/api';
import { usePick, useT } from '../../store/app';
import { Card, ErrorNote, Spinner, LinkButton } from '../../components/ui';
import { ModuleIcon } from './Learn';

interface ModuleDetail {
  slug: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  icon: string;
  color: string;
  articles: { id: string; slug: string; titleEn: string; titleHi: string; summaryEn: string; summaryHi: string; readMins: number; completed: boolean; bookmarked: boolean }[];
}

export default function ModulePage() {
  const t = useT();
  const pick = usePick();
  const { slug } = useParams();
  const q = useQuery({ queryKey: ['module', slug], queryFn: () => api.get<{ module: ModuleDetail }>(`/content/modules/${slug}`) });
  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const m = q.data!.module;
  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/learn" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700">
        <ArrowLeft className="size-4" /> {t('All modules', 'सभी मॉड्यूल')}
      </Link>
      <div className="mb-6 flex items-start gap-4">
        <div className="grid size-16 shrink-0 place-items-center rounded-3xl text-white" style={{ background: m.color }}>
          <ModuleIcon name={m.icon} className="size-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">{pick(m, 'title')}</h1>
          <p className="mt-1 text-muted">{pick(m, 'desc')}</p>
        </div>
      </div>
      <div className="space-y-3">
        {m.articles.map((a, i) => (
          <Link key={a.slug} to={`/learn/article/${a.slug}`} className="card flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
            <div className={`grid size-10 shrink-0 place-items-center rounded-full font-extrabold ${a.completed ? 'bg-teal-600 text-white' : 'bg-sand text-muted'}`}>
              {a.completed ? <CheckCircle2 className="size-5" /> : i + 1}
            </div>
            <div className="flex-1">
              <div className="font-display text-lg font-bold">{pick(a, 'title')}</div>
              <p className="text-sm text-muted">{pick(a, 'summary')}</p>
              <div className="mt-2 flex items-center gap-3 text-xs font-semibold text-muted">
                <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {a.readMins} {t('min read', 'मिनट')}</span>
                {a.bookmarked && <span className="inline-flex items-center gap-1 text-saffron-600"><Bookmark className="size-3.5" /> {t('Saved', 'सहेजा')}</span>}
              </div>
            </div>
          </Link>
        ))}
      </div>
      <Card className="mt-8 flex flex-col items-center gap-3 p-6 text-center sm:flex-row sm:text-left">
        <div className="flex-1">
          <div className="font-bold">{t('Still have questions?', 'अब भी सवाल हैं?')}</div>
          <p className="text-sm text-muted">{t('Ask Sakhi instantly, or ask a verified expert anonymously.', 'सखी से तुरंत पूछें, या सत्यापित विशेषज्ञ से गुमनाम रूप से पूछें।')}</p>
        </div>
        <div className="flex gap-2">
          <LinkButton to="/sakhi" variant="rose" size="sm">{t('Ask Sakhi', 'सखी से पूछें')}</LinkButton>
          <LinkButton to="/ask" variant="secondary" size="sm">{t('Ask an expert', 'विशेषज्ञ से पूछें')}</LinkButton>
        </div>
      </Card>
    </div>
  );
}
