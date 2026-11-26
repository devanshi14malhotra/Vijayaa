import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Play, Pause, Flame, Snowflake, Hand } from 'lucide-react';
import clsx from 'clsx';
import { useT } from '../../store/app';
import { Button, Card, PageHeader, Segmented } from '../../components/ui';

type Pattern = 'box' | '478' | 'calm';
const PATTERNS: Record<Pattern, { phases: { key: 'in' | 'hold' | 'out' | 'rest'; s: number }[] }> = {
  box: { phases: [{ key: 'in', s: 4 }, { key: 'hold', s: 4 }, { key: 'out', s: 4 }, { key: 'rest', s: 4 }] },
  '478': { phases: [{ key: 'in', s: 4 }, { key: 'hold', s: 7 }, { key: 'out', s: 8 }] },
  calm: { phases: [{ key: 'in', s: 5 }, { key: 'out', s: 5 }] },
};

function Breather() {
  const t = useT();
  const [pattern, setPattern] = useState<Pattern>('box');
  const [on, setOn] = useState(false);
  const [pi, setPi] = useState(0);
  const [left, setLeft] = useState(PATTERNS.box.phases[0].s);
  const [cycles, setCycles] = useState(0);
  const phases = PATTERNS[pattern].phases;

  useEffect(() => {
    setPi(0);
    setLeft(PATTERNS[pattern].phases[0].s);
    setCycles(0);
  }, [pattern]);

  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(id);
  }, [on]);
  useEffect(() => {
    if (left > 0) return;
    const n = (pi + 1) % phases.length;
    if (n === 0) setCycles((c) => c + 1);
    setPi(n);
    setLeft(phases[n].s);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  const ph = phases[pi];
  const big = ph.key === 'in' || (ph.key === 'hold' && phases[pi - 1]?.key === 'in');
  const label = { in: t('Breathe in', 'साँस लें'), hold: t('Hold', 'रोकें'), out: t('Breathe out', 'साँस छोड़ें'), rest: t('Rest', 'रुकें') }[ph.key];

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{t('Guided breathing', 'निर्देशित साँस')}</h2>
        <Segmented value={pattern} onChange={setPattern} options={[{ id: 'box', label: 'Box 4-4-4-4' }, { id: '478', label: '4-7-8' }, { id: 'calm', label: t('Calm 5-5', 'शांत 5-5') }]} />
      </div>
      <div className="my-6 flex flex-col items-center">
        <div className="relative grid size-64 place-items-center">
          <div className="absolute rounded-full bg-teal-200/60 transition-all ease-in-out" style={{ width: on && big ? '100%' : '42%', height: on && big ? '100%' : '42%', transitionDuration: `${ph.s * 1000}ms` }} />
          <div className="absolute rounded-full bg-teal-300/50 transition-all ease-in-out" style={{ width: on && big ? '78%' : '36%', height: on && big ? '78%' : '36%', transitionDuration: `${ph.s * 1000}ms` }} />
          <div className="relative grid size-32 place-items-center rounded-full bg-teal-700 text-center text-white shadow-lift">
            <div>
              <div className="text-sm font-bold">{on ? label : t('Ready?', 'तैयार?')}</div>
              <div className="font-display text-4xl font-extrabold">{on ? left : '•'}</div>
            </div>
          </div>
        </div>
        <div className="mt-4 text-sm font-semibold text-muted">{t(`${cycles} cycles completed`, `${cycles} चक्र पूरे`)}</div>
        <Button className="mt-4" size="lg" onClick={() => setOn((o) => !o)} icon={on ? <Pause className="size-5" /> : <Play className="size-5" />}>
          {on ? t('Pause', 'रोकें') : t('Begin', 'शुरू करें')}
        </Button>
      </div>
      <p className="text-center text-sm text-muted">
        {pattern === '478' ? t('4-7-8 slows the heart — great for hot flashes, panic and falling asleep.', '4-7-8 धड़कन धीमी करती है — हॉट फ़्लैश, घबराहट और नींद के लिए बढ़िया।') : pattern === 'box' ? t('Box breathing steadies anxiety and PMS irritability in about 2 minutes.', 'बॉक्स ब्रीदिंग लगभग 2 मिनट में घबराहट और PMS चिड़चिड़ापन शांत करती है।') : t('Slow, even breaths relax the belly and ease cramps.', 'धीमी, बराबर साँसें पेट को आराम देती हैं और ऐंठन कम करती हैं।')}
      </p>
    </Card>
  );
}

function Grounding() {
  const t = useT();
  const steps = [
    { n: 5, label: t('things you can SEE', 'चीज़ें जो दिख रही हैं'), emoji: '👀' },
    { n: 4, label: t('things you can TOUCH', 'चीज़ें जिन्हें छू सकती हैं'), emoji: '✋' },
    { n: 3, label: t('things you can HEAR', 'आवाज़ें जो सुनाई दे रही हैं'), emoji: '👂' },
    { n: 2, label: t('things you can SMELL', 'गंध जो आ रही है'), emoji: '👃' },
    { n: 1, label: t('thing you can TASTE', 'स्वाद जो महसूस हो'), emoji: '👅' },
  ];
  const [i, setI] = useState(0);
  const [ticks, setTicks] = useState(0);
  const s = steps[i];
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2">
        <Hand className="size-5 text-saffron-600" />
        <h2 className="text-2xl font-bold">5-4-3-2-1 {t('grounding', 'ग्राउंडिंग')}</h2>
      </div>
      <p className="mt-1 text-sm text-muted">{t('When anxiety or panic rises, bring yourself back to now.', 'जब घबराहट बढ़े, ख़ुद को अभी में वापस लाएँ।')}</p>
      {i < steps.length ? (
        <div className="mt-5 text-center">
          <div className="text-5xl">{s.emoji}</div>
          <div className="mt-2 font-display text-2xl font-bold">{t('Notice', 'ध्यान दें')} {s.n} {s.label}</div>
          <div className="mt-4 flex justify-center gap-2">
            {Array.from({ length: s.n }, (_, k) => (
              <button key={k} onClick={() => setTicks((x) => Math.max(x, k + 1))} className={clsx('size-11 rounded-full border-2 text-lg font-bold transition', k < ticks ? 'border-saffron-500 bg-saffron-400 text-ink' : 'border-line bg-white text-muted')}>
                {k + 1}
              </button>
            ))}
          </div>
          <Button
            className="mt-5"
            variant="saffron"
            disabled={ticks < s.n}
            onClick={() => {
              setI(i + 1);
              setTicks(0);
            }}
          >
            {t('Next', 'आगे')}
          </Button>
        </div>
      ) : (
        <div className="mt-6 text-center">
          <div className="text-5xl">🌿</div>
          <div className="mt-2 font-display text-2xl font-bold">{t('You are here. You are safe.', 'आप यहाँ हैं। आप सुरक्षित हैं।')}</div>
          <Button className="mt-4" variant="secondary" onClick={() => setI(0)}>{t('Start again', 'फिर से')}</Button>
        </div>
      )}
    </Card>
  );
}

function HeatTimer() {
  const t = useT();
  const [left, setLeft] = useState(0);
  const running = left > 0;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  const start = (min: number) => setLeft(min * 60);
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2"><Flame className="size-5 text-rose-500" /><h2 className="text-2xl font-bold">{t('Heat-pad timer', 'सिकाई टाइमर')}</h2></div>
      <p className="mt-1 text-sm text-muted">{t('15–20 minutes of warmth on the lower belly relaxes the uterus. Use a towel layer — never directly on skin.', 'पेट के निचले हिस्से पर 15–20 मिनट की गर्माहट गर्भाशय को आराम देती है। तौलिए की परत रखें — सीधे त्वचा पर नहीं।')}</p>
      <div className="mt-4 text-center font-display text-5xl font-extrabold text-rose-500">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
      <div className="mt-4 flex justify-center gap-2">
        {[10, 15, 20].map((m) => <Button key={m} size="sm" variant="secondary" onClick={() => start(m)}>{m} {t('min', 'मिनट')}</Button>)}
        {left > 0 && <Button size="sm" variant="ghost" onClick={() => start(0)}>{t('Stop', 'रोकें')}</Button>}
      </div>
      {!running && <p className="mt-3 text-center text-xs text-muted">{t('Pick a duration to start.', 'शुरू करने के लिए समय चुनें।')}</p>}
    </Card>
  );
}

export default function Relief() {
  const t = useT();
  return (
    <div>
      <Link to="/wellness" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700"><ArrowLeft className="size-4" /> {t('Wellness', 'वेलनेस')}</Link>
      <PageHeader eyebrow={t('Quick relief', 'तुरंत राहत')} title={t('Feel better, right now', 'अभी बेहतर महसूस करें')} subtitle={t('Short tools for cramps, anxiety, hot flashes and overwhelming moments.', 'ऐंठन, घबराहट, हॉट फ़्लैश और भारी पलों के लिए छोटे उपाय।')} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Breather />
        <div className="space-y-6">
          <Grounding />
          <HeatTimer />
          <Card className="p-6">
            <div className="flex items-center gap-2"><Snowflake className="size-5 text-sky-600" /><h2 className="text-2xl font-bold">{t('Hot flash first-aid', 'हॉट फ़्लैश प्राथमिक उपचार')}</h2></div>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                t('Sip cool water slowly; place a damp cloth on your neck or wrists.', 'धीरे-धीरे ठंडा पानी पिएँ; गर्दन या कलाई पर गीला कपड़ा रखें।'),
                t('Loosen layers and move to a breeze or fan.', 'कपड़े ढीले करें और हवा या पंखे के पास जाएँ।'),
                t('Do 4-7-8 breathing — it shortens many flashes.', '4-7-8 साँस लें — इससे कई फ़्लैश छोटे होते हैं।'),
                t('Avoid hot chai, spicy food and alcohol in the evening.', 'शाम को गर्म चाय, मसालेदार खाना और शराब से बचें।'),
              ].map((x) => <li key={x} className="flex gap-2"><span>•</span>{x}</li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
