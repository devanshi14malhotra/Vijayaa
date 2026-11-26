import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, Clock, Volume2, Share2, ShieldCheck, XCircle } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { speak, stopSpeaking } from '../../lib/speech';
import { useApp, usePick, useT } from '../../store/app';
import { Button, Card, ErrorNote, Spinner, toast } from '../../components/ui';

interface QuizQ { qEn: string; qHi: string; options: { en: string; hi: string }[]; answer: number }
interface ArticleRes {
  article: { id: string; slug: string; titleEn: string; titleHi: string; summaryEn: string; summaryHi: string; bodyEn: string; bodyHi: string; readMins: number; reviewedBy: string | null; quiz: QuizQ[] | null; module: { slug: string; titleEn: string; titleHi: string; color: string } };
  bookmarked: boolean;
  completed: boolean;
  next: { slug: string; titleEn: string; titleHi: string } | null;
  prev: { slug: string; titleEn: string; titleHi: string } | null;
}

export default function ArticlePage() {
  const t = useT();
  const pick = usePick();
  const { lang, user } = useApp();
  const { slug } = useParams();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['article', slug], queryFn: () => api.get<ArticleRes>(`/content/articles/${slug}`) });
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0 });
    return () => stopSpeaking();
  }, [slug]);

  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const { article: a, bookmarked, completed, next, prev } = q.data!;
  const body = pick(a, 'body');
  const quiz = a.quiz ?? [];

  async function complete(score?: number) {
    if (!user) return;
    await api.post(`/content/articles/${a.slug}/complete`, score !== undefined ? { quizScore: score } : {});
    qc.invalidateQueries({ queryKey: ['article', slug] });
    qc.invalidateQueries({ queryKey: ['modules'] });
    qc.invalidateQueries({ queryKey: ['module', a.module.slug] });
  }

  const score = quiz.length ? Math.round((quiz.filter((qq, i) => answers[i] === qq.answer).length / quiz.length) * 100) : 0;

  return (
    <article className="mx-auto max-w-3xl">
      <Link to={`/learn/${a.module.slug}`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700">
        <ArrowLeft className="size-4" /> {pick(a.module, 'title')}
      </Link>
      <div className="h-1.5 w-16 rounded-full" style={{ background: a.module.color }} />
      <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-[2.6rem]">{pick(a, 'title')}</h1>
      <p className="mt-2 text-lg text-muted">{pick(a, 'summary')}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="inline-flex items-center gap-1 font-semibold text-muted"><Clock className="size-4" /> {a.readMins} {t('min read', 'मिनट')}</span>
        {a.reviewedBy && <span className="inline-flex items-center gap-1 font-semibold text-teal-700"><ShieldCheck className="size-4" /> {t('Reviewed by', 'जाँचकर्ता:')} {a.reviewedBy}</span>}
        <span className="flex-1" />
        <Button size="sm" variant="secondary" icon={<Volume2 className="size-4" />} onClick={() => speak(body, lang)}>{t('Listen', 'सुनें')}</Button>
        {user && (
          <Button
            size="sm"
            variant="secondary"
            icon={bookmarked ? <BookmarkCheck className="size-4 text-saffron-600" /> : <Bookmark className="size-4" />}
            onClick={async () => {
              await api.post(`/content/articles/${a.slug}/bookmark`);
              qc.invalidateQueries({ queryKey: ['article', slug] });
              qc.invalidateQueries({ queryKey: ['learning'] });
            }}
          >
            {bookmarked ? t('Saved', 'सहेजा') : t('Save', 'सहेजें')}
          </Button>
        )}
        <Button
          size="sm"
          variant="secondary"
          icon={<Share2 className="size-4" />}
          onClick={async () => {
            const url = window.location.href;
            if (navigator.share) await navigator.share({ title: pick(a, 'title'), url }).catch(() => {});
            else {
              await navigator.clipboard.writeText(url);
              toast.success(t('Link copied', 'लिंक कॉपी हुआ'));
            }
          }}
        >
          {t('Share', 'साझा करें')}
        </Button>
      </div>

      <Card className="mt-6 p-6 sm:p-8">
        <div className="prose-vj">
          <ReactMarkdown>{body}</ReactMarkdown>
        </div>
      </Card>

      {quiz.length > 0 && (
        <Card className="mt-6 p-6">
          <h2 className="text-2xl font-bold">{t('Quick check', 'छोटी जाँच')} ✨</h2>
          <div className="mt-4 space-y-5">
            {quiz.map((qq, i) => (
              <div key={i}>
                <div className="font-bold">{i + 1}. {lang === 'hi' ? qq.qHi : qq.qEn}</div>
                <div className="mt-2 grid gap-2">
                  {qq.options.map((o, j) => {
                    const chosen = answers[i] === j;
                    const correct = submitted && j === qq.answer;
                    const wrong = submitted && chosen && j !== qq.answer;
                    return (
                      <button
                        key={j}
                        disabled={submitted}
                        onClick={() => setAnswers((x) => ({ ...x, [i]: j }))}
                        className={clsx('flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition', correct ? 'border-teal-600 bg-teal-50' : wrong ? 'border-red-400 bg-red-50' : chosen ? 'border-teal-700 bg-teal-50' : 'border-line bg-white hover:border-teal-200')}
                      >
                        {o[lang]}
                        {correct && <CheckCircle2 className="size-4 text-teal-700" />}
                        {wrong && <XCircle className="size-4 text-red-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {!submitted ? (
            <Button
              className="mt-5"
              disabled={Object.keys(answers).length < quiz.length}
              onClick={async () => {
                setSubmitted(true);
                await complete(score);
              }}
            >
              {t('Check answers', 'जवाब जाँचें')}
            </Button>
          ) : (
            <div className="mt-5 rounded-2xl bg-saffron-50 p-4 font-bold">
              {score === 100 ? t('Perfect! 🎉 You\'ve got this.', 'बिल्कुल सही! 🎉 शाबाश।') : t(`You scored ${score}%. Every bit of learning counts 💛`, `आपका स्कोर ${score}%। हर सीख मायने रखती है 💛`)}
            </div>
          )}
        </Card>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {user && !completed && !quiz.length ? (
          <Button
            variant="saffron"
            icon={<CheckCircle2 className="size-4" />}
            onClick={async () => {
              await complete();
              toast.success(t('Lesson completed! 🌸', 'पाठ पूरा हुआ! 🌸'));
            }}
          >
            {t('Mark as completed', 'पूरा हुआ चिह्नित करें')}
          </Button>
        ) : completed ? (
          <span className="inline-flex items-center gap-1.5 font-bold text-teal-700"><CheckCircle2 className="size-5" /> {t('Completed', 'पूरा हुआ')}</span>
        ) : !user ? (
          <Link to="/signup" className="text-sm font-bold text-teal-700">{t('Sign up to track your progress →', 'प्रगति ट्रैक करने के लिए साइन अप करें →')}</Link>
        ) : <span />}
        <div className="flex gap-2">
          {prev && <Link to={`/learn/article/${prev.slug}`} className="chip"><ArrowLeft className="size-4" /> {t('Previous', 'पिछला')}</Link>}
          {next && <Link to={`/learn/article/${next.slug}`} className="chip chip-on">{pick(next, 'title').slice(0, 32)}… <ArrowRight className="size-4" /></Link>}
        </div>
      </div>
    </article>
  );
}
