import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, Mic, MicOff, ChevronDown, Droplets, Moon, Footprints, ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { saveLog } from '../../lib/offline';
import { listen, speechSupported } from '../../lib/speech';
import { useApp, useT } from '../../store/app';
import { Button, Card, PageHeader, ScalePicker, Spinner, toast } from '../../components/ui';
import { FLOWS, MOODS, PCOS_EXTRA, SYMPTOMS_BY_STAGE, SYMPTOM_LABELS, addDaysISO, fmtDate, todayISO } from '../../lib/constants';
import type { DailyLog as Log } from '../../lib/types';

const FACES = ['😣', '😕', '😐', '🙂', '😄'];

export default function DailyLog() {
  const t = useT();
  const { lang, user } = useApp();
  const params = useParams();
  const date = params.date ?? todayISO();
  const nav = useNavigate();
  const qc = useQueryClient();
  const stage = user?.profile?.lifeStage ?? 'MENSTRUATING';
  const conditions = user?.profile?.conditions ?? [];

  const q = useQuery({ queryKey: ['log', date], queryFn: () => api.get<{ log: Log | null }>(`/track/logs/${date}`) });
  const [symptoms, setSymptoms] = useState<Record<string, number>>({});
  const [flow, setFlow] = useState<string>('NONE');
  const [pain, setPain] = useState(0);
  const [mood, setMood] = useState<number | null>(null);
  const [moods, setMoods] = useState<string[]>([]);
  const [energy, setEnergy] = useState<number | null>(null);
  const [sleepHours, setSleepHours] = useState<number | ''>('');
  const [sleepQuality, setSleepQuality] = useState<number | null>(null);
  const [water, setWater] = useState(0);
  const [exercise, setExercise] = useState<number | ''>('');
  const [discharge, setDischarge] = useState('');
  const [journal, setJournal] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const [listening, setListening] = useState(false);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => {
    const l = q.data?.log;
    setSymptoms(l?.symptoms ?? {});
    setFlow(l?.flow ?? 'NONE');
    setPain(l?.pain ?? 0);
    setMood(l?.mood ?? null);
    setMoods(l?.moods ?? []);
    setEnergy(l?.energy ?? null);
    setSleepHours(l?.sleepHours ?? '');
    setSleepQuality(l?.sleepQuality ?? null);
    setWater(l?.water ?? 0);
    setExercise(l?.exercise ?? '');
    setDischarge(l?.discharge ?? '');
    setJournal(l?.journal ?? '');
  }, [q.data]);

  const symptomKeys = useMemo(() => {
    let keys = [...SYMPTOMS_BY_STAGE[stage]];
    if (conditions.includes('PCOS')) keys = [...new Set([...keys, ...PCOS_EXTRA])];
    if (showAll) keys = [...new Set([...keys, ...Object.keys(SYMPTOM_LABELS)])];
    return keys;
  }, [stage, conditions, showAll]);

  const showFlow = !['PRE_MENARCHE', 'SUPPORTER'].includes(stage);

  async function save() {
    setSaving(true);
    try {
      const body = {
        symptoms,
        flow: showFlow ? flow : null,
        pain,
        mood,
        moods,
        energy,
        sleepHours: sleepHours === '' ? null : Number(sleepHours),
        sleepQuality,
        water,
        exercise: exercise === '' ? null : Number(exercise),
        discharge: discharge || null,
        journal: journal.trim() || null,
      };
      const r = await saveLog(date, body);
      qc.invalidateQueries({ queryKey: ['log', date] });
      qc.invalidateQueries({ queryKey: ['insights'] });
      qc.invalidateQueries({ queryKey: ['logs'] });
      qc.invalidateQueries({ queryKey: ['cycles'] });
      toast.success(r.queued ? t('Saved offline — will sync when you\'re back online', 'ऑफ़लाइन सहेजा — ऑनलाइन होने पर सिंक होगा') : t('Saved! Thank you for checking in 💗', 'सहेजा गया! अपना हाल बताने के लिए धन्यवाद 💗'));
      if (stage === 'MENOPAUSE' && flow !== 'NONE') toast.info(t('Bleeding after menopause should be checked by a doctor.', 'मेनोपॉज़ के बाद ब्लीडिंग की जाँच डॉक्टर से ज़रूर कराएँ।'));
      if (pain >= 8) toast.info(t('Severe pain isn\'t normal. Consider booking a doctor.', 'तेज़ दर्द सामान्य नहीं है। डॉक्टर से मिलने पर विचार करें।'));
      nav(-1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function toggleVoice() {
    if (listening) {
      stopRef.current();
      setListening(false);
      return;
    }
    const base = journal ? `${journal} ` : '';
    setListening(true);
    stopRef.current = listen(
      lang,
      (text) => setJournal(base + text),
      (err) => {
        setListening(false);
        if (err && err !== 'no-speech' && err !== 'aborted') toast.error(t('Voice input not available right now.', 'अभी आवाज़ इनपुट उपलब्ध नहीं।'));
      },
    );
  }

  if (q.isLoading) return <Spinner />;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow={t('Daily check-in', 'रोज़ का हाल')}
        title={
          <span className="flex items-center gap-2">
            <button onClick={() => nav(`/track/log/${addDaysISO(date, -1)}`, { replace: true })} className="rounded-full p-1 hover:bg-sand" aria-label="Previous day"><ChevronLeft className="size-6" /></button>
            {date === todayISO() ? t('How are you today?', 'आज आप कैसी हैं?') : fmtDate(date, lang, { weekday: 'short', day: 'numeric', month: 'long' })}
            {date < todayISO() && <button onClick={() => nav(`/track/log/${addDaysISO(date, 1)}`, { replace: true })} className="rounded-full p-1 hover:bg-sand" aria-label="Next day"><ChevronRight className="size-6" /></button>}
          </span>
        }
        subtitle={t('Log only what you want — every bit helps you and your doctor see patterns.', 'जितना चाहें उतना दर्ज करें — हर जानकारी आपको और डॉक्टर को पैटर्न देखने में मदद करती है।')}
      />

      <div className="space-y-4">
        {showFlow && (
          <Card className="p-5">
            <div className="mb-3 font-display text-lg font-bold">{t('Bleeding', 'ब्लीडिंग')}</div>
            <div className="flex flex-wrap gap-2">
              {FLOWS.map((f) => (
                <button key={f.id} onClick={() => setFlow(f.id)} className={clsx('chip', flow === f.id && (f.id === 'NONE' ? 'chip-on' : '!border-rose-500 !bg-rose-500 !text-white'))}>
                  {f.drops > 0 && <span>{'💧'.repeat(f.drops)}</span>}
                  {f[lang]}
                </button>
              ))}
            </div>
            {flow !== 'NONE' && <p className="mt-2 text-xs text-muted">{t('Logging bleeding outside a period automatically starts a new period in your tracker.', 'पीरियड के बाहर ब्लीडिंग दर्ज करने पर ट्रैकर में नया पीरियड शुरू हो जाता है।')}</p>}
          </Card>
        )}

        <Card className="p-5">
          <div className="mb-1 font-display text-lg font-bold">{t('Mood', 'मूड')}</div>
          <div className="mb-4 flex gap-2">
            {FACES.map((f, i) => (
              <button key={i} onClick={() => setMood(i + 1)} className={clsx('grid size-12 place-items-center rounded-2xl text-2xl transition', mood === i + 1 ? 'scale-110 bg-saffron-100 ring-2 ring-saffron-400' : 'bg-sand hover:bg-line')} aria-label={`Mood ${i + 1}`}>
                {f}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button key={m.id} onClick={() => setMoods((xs) => (xs.includes(m.id) ? xs.filter((x) => x !== m.id) : [...xs, m.id]))} className={clsx('chip', moods.includes(m.id) && 'chip-on')}>
                {m.emoji} {m[lang]}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-display text-lg font-bold">{t('Symptoms', 'लक्षण')}</div>
            <span className="text-xs text-muted">0 = {t('none', 'नहीं')} · 5 = {t('severe', 'बहुत तेज़')}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {symptomKeys.map((k) => (
              <div key={k} className={clsx('flex flex-col gap-2 rounded-xl p-3 transition', (symptoms[k] ?? 0) > 0 ? 'bg-rose-50' : 'bg-cream')}>
                <span className="text-sm font-bold">{SYMPTOM_LABELS[k]?.emoji} {SYMPTOM_LABELS[k]?.[lang] ?? k}</span>
                <ScalePicker value={symptoms[k] ?? 0} onChange={(v) => setSymptoms((s) => ({ ...s, [k]: v }))} />
              </div>
            ))}
          </div>
          {!showAll && (
            <button onClick={() => setShowAll(true)} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-teal-700">
              <ChevronDown className="size-4" /> {t('Show all symptoms', 'सभी लक्षण दिखाएँ')}
            </button>
          )}
          <div className="mt-5">
            <div className="mb-1 flex items-center justify-between text-sm font-bold">
              <span>{t('Overall pain', 'कुल दर्द')}</span>
              <span className={clsx('rounded-full px-2.5 py-0.5', pain >= 7 ? 'bg-red-100 text-red-700' : pain >= 4 ? 'bg-saffron-100 text-saffron-600' : 'bg-teal-50 text-teal-700')}>{pain}/10</span>
            </div>
            <input type="range" min={0} max={10} value={pain} onChange={(e) => setPain(Number(e.target.value))} className="w-full accent-rose-500" aria-label="Pain" />
          </div>
          {stage !== 'PRE_MENARCHE' && stage !== 'SUPPORTER' && (
            <div className="mt-4">
              <span className="label">{t('Discharge', 'डिस्चार्ज')}</span>
              <div className="flex flex-wrap gap-2">
                {[
                  ['', t('Not noted', 'ध्यान नहीं')],
                  ['DRY', t('Dry', 'सूखा')],
                  ['STICKY', t('Sticky', 'चिपचिपा')],
                  ['CREAMY', t('Creamy', 'क्रीमी')],
                  ['EGG_WHITE', t('Clear & stretchy', 'साफ़ और खिंचने वाला')],
                  ['UNUSUAL', t('Unusual colour / smell', 'असामान्य रंग / गंध')],
                ].map(([id, label]) => (
                  <button key={id} onClick={() => setDischarge(id)} className={clsx('chip', discharge === id && 'chip-on')}>{label}</button>
                ))}
              </div>
              {discharge === 'UNUSUAL' && <p className="mt-2 text-xs font-semibold text-saffron-600">{t('Itching, a strong smell or green/grey colour can mean an infection — please see a doctor.', 'खुजली, तेज़ गंध या हरा/भूरा रंग संक्रमण का संकेत हो सकता है — डॉक्टर से मिलें।')}</p>}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-3 font-display text-lg font-bold">{t('Body & habits', 'शरीर और आदतें')}</div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="label">⚡ {t('Energy', 'ऊर्जा')}</span>
              <ScalePicker value={energy ?? 0} onChange={(v) => setEnergy(v || null)} colors="teal" />
            </div>
            <div>
              <span className="label"><Moon className="inline size-4" /> {t('Sleep quality', 'नींद की गुणवत्ता')}</span>
              <ScalePicker value={sleepQuality ?? 0} onChange={(v) => setSleepQuality(v || null)} colors="teal" />
            </div>
            <label>
              <span className="label">{t('Hours slept', 'कितने घंटे सोईं')}</span>
              <input className="field" type="number" min={0} max={24} step={0.5} value={sleepHours} onChange={(e) => setSleepHours(e.target.value === '' ? '' : Number(e.target.value))} />
            </label>
            <label>
              <span className="label"><Footprints className="inline size-4" /> {t('Exercise (minutes)', 'व्यायाम (मिनट)')}</span>
              <input className="field" type="number" min={0} max={600} value={exercise} onChange={(e) => setExercise(e.target.value === '' ? '' : Number(e.target.value))} />
            </label>
          </div>
          <div className="mt-4">
            <span className="label"><Droplets className="inline size-4 text-sky-600" /> {t('Glasses of water', 'पानी के गिलास')}: {water}</span>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 10 }, (_, i) => (
                <button key={i} onClick={() => setWater(i + 1 === water ? i : i + 1)} className={clsx('h-9 w-7 rounded-b-lg rounded-t-sm border-2 transition', i < water ? 'border-sky-500 bg-sky-200' : 'border-line bg-white')} aria-label={`${i + 1} glasses`} />
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-1 flex items-center justify-between">
            <div className="font-display text-lg font-bold">{t('Journal', 'डायरी')}</div>
            {speechSupported() && (
              <Button size="sm" variant={listening ? 'rose' : 'secondary'} onClick={toggleVoice} icon={listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}>
                {listening ? t('Stop', 'रोकें') : t('Speak', 'बोलें')}
              </Button>
            )}
          </div>
          <p className="mb-2 text-sm text-muted">{t('How was your day? What\'s on your mind? Vijayaa gently scores the mood of your entry to spot patterns — it stays private.', 'आपका दिन कैसा रहा? मन में क्या है? विजया पैटर्न देखने के लिए आपकी प्रविष्टि के मूड का स्कोर देता है — यह निजी रहता है।')}</p>
          <textarea className="field min-h-32" value={journal} onChange={(e) => setJournal(e.target.value)} placeholder={t('Today I felt…', 'आज मुझे लगा…')} maxLength={5000} />
          {q.data?.log?.moodLabel && (
            <div className="mt-2 text-xs text-muted">
              {t('Last mood reading:', 'पिछला मूड:')} <b>{{ positive: t('positive 🌼', 'सकारात्मक 🌼'), mixed: t('mixed 🌤️', 'मिला-जुला 🌤️'), low: t('low 🌧️ — be gentle with yourself', 'उदास 🌧️ — ख़ुद के प्रति नरम रहें') }[q.data.log.moodLabel] ?? q.data.log.moodLabel}</b>
            </div>
          )}
        </Card>

        <div className="sticky bottom-20 z-10 flex justify-end sm:bottom-4">
          <Button size="lg" variant="rose" onClick={save} loading={saving} icon={<Save className="size-5" />} className="shadow-lift">
            {t('Save check-in', 'हाल सहेजें')}
          </Button>
        </div>
      </div>
    </div>
  );
}
