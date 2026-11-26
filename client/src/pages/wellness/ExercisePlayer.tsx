import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Play, Pause, SkipForward, RotateCcw, Volume2, VolumeX, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { speak, stopSpeaking } from '../../lib/speech';
import { useApp, usePick, useT } from '../../store/app';
import { Button, Card, ErrorNote, Spinner, toast } from '../../components/ui';
import { DynIcon } from '../../components/DynIcon';

interface Step { en: string; hi: string; seconds: number }
interface Exercise { slug: string; kind: string; titleEn: string; titleHi: string; descEn: string; descHi: string; durationMin: number; steps: Step[]; icon: string; color: string }

export default function ExercisePlayer() {
  const t = useT();
  const pick = usePick();
  const { lang, user } = useApp();
  const { slug } = useParams();
  const q = useQuery({ queryKey: ['exercise', slug], queryFn: () => api.get<{ exercise: Exercise }>(`/content/exercises/${slug}`) });
  const ex = q.data?.exercise;
  const isBreath = ex?.kind === 'BREATHING';
  const isWritten = ex?.kind === 'CBT' || ex?.kind === 'JOURNALING';
  const [running, setRunning] = useState(false);
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(0);
  const [round, setRound] = useState(1);
  const [voice, setVoice] = useState(true);
  const [done, setDone] = useState(false);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const timer = useRef<number | null>(null);
  const ROUNDS = isBreath ? 4 : 1;

  useEffect(() => {
    if (ex) {
      setIdx(0);
      setLeft(ex.steps[0]?.seconds ?? 0);
    }
    return () => stopSpeaking();
  }, [ex]);

  useEffect(() => {
    if (!running || !ex || isWritten) return;
    timer.current = window.setInterval(() => setLeft((l) => l - 1), 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [running, ex, isWritten]);

  useEffect(() => {
    if (!ex || !running || left > 0) return;
    if (idx < ex.steps.length - 1) {
      setIdx(idx + 1);
      setLeft(ex.steps[idx + 1].seconds);
    } else if (round < ROUNDS) {
      setRound(round + 1);
      setIdx(0);
      setLeft(ex.steps[0].seconds);
    } else {
      setRunning(false);
      finish();
    }
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (running && voice && ex && !isWritten) speak(lang === 'hi' ? ex.steps[idx].hi : ex.steps[idx].en, lang);
  }, [idx, round, running]); // eslint-disable-line react-hooks/exhaustive-deps

  async function finish() {
    setDone(true);
    stopSpeaking();
    if (user && ex) {
      const payload = isWritten ? { notes: Object.fromEntries(ex.steps.map((s, i) => [s.en, notes[i] ?? ''])) } : {};
      await api.post(`/content/exercises/${ex.slug}/done`, payload).catch(() => {});
    }
    toast.success(t('Well done. Take a moment to notice how you feel 🌸', 'शाबाश। एक पल रुककर देखें कि आप कैसा महसूस कर रही हैं 🌸'));
  }

  if (q.isLoading) return <Spinner />;
  if (q.error || !ex) return <ErrorNote error={q.error ?? new Error('Not found')} />;
  const step = ex.steps[idx];
  const progress = ((idx + (step ? 1 - left / step.seconds : 0)) / ex.steps.length) * 100;
  const breathPhase = isBreath ? (step?.en.toLowerCase().includes('in') && !step.en.toLowerCase().includes('hold') ? 'in' : step?.en.toLowerCase().includes('out') || step?.en.toLowerCase().includes('exhale') ? 'out' : 'hold') : null;

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/wellness" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700"><ArrowLeft className="size-4" /> {t('Wellness', 'वेलनेस')}</Link>
      <div className="mb-5 flex items-center gap-4">
        <div className="grid size-14 place-items-center rounded-2xl text-white" style={{ background: ex.color }}>
          <DynIcon name={ex.icon} className="size-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">{pick(ex, 'title')}</h1>
          <p className="text-muted">{pick(ex, 'desc')}</p>
        </div>
      </div>

      {isWritten ? (
        <Card className="p-6">
          <div className="space-y-5">
            {ex.steps.map((s, i) => (
              <label key={i} className="block">
                <span className="label">{i + 1}. {lang === 'hi' ? s.hi : s.en}</span>
                <textarea className="field" rows={2} value={notes[i] ?? ''} onChange={(e) => setNotes({ ...notes, [i]: e.target.value })} />
              </label>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">{t('Your answers are private and saved to your account only.', 'आपके जवाब निजी हैं और सिर्फ़ आपके खाते में सहेजे जाते हैं।')}</p>
          <Button className="mt-4" onClick={finish} disabled={done} icon={<CheckCircle2 className="size-4" />}>{done ? t('Saved', 'सहेजा') : t('Finish & save', 'पूरा करें और सहेजें')}</Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="h-1.5 bg-sand">
            <div className="h-full transition-all duration-1000" style={{ width: `${done ? 100 : progress}%`, background: ex.color }} />
          </div>
          <div className="flex flex-col items-center p-8 text-center">
            {isBreath && (
              <div className="relative my-4 grid size-56 place-items-center">
                <div
                  className="absolute rounded-full opacity-25 transition-all ease-in-out"
                  style={{ background: ex.color, width: breathPhase === 'in' || (breathPhase === 'hold' && idx === 1) ? '100%' : '45%', height: breathPhase === 'in' || (breathPhase === 'hold' && idx === 1) ? '100%' : '45%', transitionDuration: `${(step?.seconds ?? 4) * 1000}ms` }}
                />
                <div className="relative grid size-28 place-items-center rounded-full text-white shadow-lift" style={{ background: ex.color }}>
                  <span className="font-display text-4xl font-extrabold">{running ? left : '•'}</span>
                </div>
              </div>
            )}
            {done ? (
              <div className="py-6">
                <CheckCircle2 className="mx-auto size-14 text-teal-600" />
                <div className="mt-3 font-display text-2xl font-bold">{t('Complete!', 'पूरा हुआ!')}</div>
                <p className="mt-1 text-muted">{t('How do you feel? You can log it in your daily check-in.', 'कैसा महसूस हो रहा है? आप इसे रोज़ के हाल में दर्ज कर सकती हैं।')}</p>
              </div>
            ) : (
              <>
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
                  {t('Step', 'चरण')} {idx + 1}/{ex.steps.length}
                  {isBreath && ` · ${t('Round', 'राउंड')} ${round}/${ROUNDS}`}
                </div>
                <p className="mt-3 min-h-20 max-w-lg font-display text-2xl font-bold leading-snug">{lang === 'hi' ? step?.hi : step?.en}</p>
                {!isBreath && <div className="mt-4 font-display text-6xl font-extrabold" style={{ color: ex.color }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>}
              </>
            )}
            <div className="mt-6 flex items-center gap-2">
              {!done ? (
                <>
                  <Button size="lg" onClick={() => setRunning((r) => !r)} icon={running ? <Pause className="size-5" /> : <Play className="size-5" />}>
                    {running ? t('Pause', 'रोकें') : idx === 0 && round === 1 && left === ex.steps[0].seconds ? t('Start', 'शुरू करें') : t('Resume', 'जारी रखें')}
                  </Button>
                  <Button size="lg" variant="secondary" onClick={() => setLeft(0)} disabled={!running} aria-label={t('Next step', 'अगला चरण')} icon={<SkipForward className="size-5" />} />
                </>
              ) : (
                <Button size="lg" variant="secondary" icon={<RotateCcw className="size-5" />} onClick={() => { setDone(false); setIdx(0); setRound(1); setLeft(ex.steps[0].seconds); }}>{t('Do it again', 'फिर से करें')}</Button>
              )}
              <button onClick={() => { setVoice((v) => !v); stopSpeaking(); }} className={clsx('grid size-12 place-items-center rounded-full border', voice ? 'border-teal-700 text-teal-700' : 'border-line text-muted')} aria-label={t('Voice guidance', 'आवाज़ मार्गदर्शन')}>
                {voice ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
              </button>
            </div>
          </div>
          <ol className="border-t border-line p-5 text-sm">
            {ex.steps.map((s, i) => (
              <li key={i} className={clsx('flex gap-3 rounded-xl px-3 py-2', i === idx && !done && 'bg-teal-50 font-semibold')}>
                <span className="w-5 shrink-0 text-muted">{i + 1}.</span>
                <span className="flex-1">{lang === 'hi' ? s.hi : s.en}</span>
                <span className="text-muted">{s.seconds}s</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
      <p className="mt-4 text-center text-xs text-muted">{t('Stop if anything hurts. Pregnant or recovering from surgery? Check with your doctor first.', 'दर्द हो तो रुकें। गर्भवती हैं या सर्जरी से उबर रही हैं? पहले डॉक्टर से पूछें।')}</p>
    </div>
  );
}
