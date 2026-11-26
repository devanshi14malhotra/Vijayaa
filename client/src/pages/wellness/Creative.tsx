import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eraser, Download, Trash2, Shuffle, Save } from 'lucide-react';
import clsx from 'clsx';
import { useApp, useT } from '../../store/app';
import { Button, Card, PageHeader, toast } from '../../components/ui';

const COLORS = ['#2B2622', '#DB2777', '#E8941F', '#137269', '#2563EB', '#7C3AED', '#15803D', '#F5C46B'];
const PROMPTS = [
  { en: 'Draw how your body feels today — use colours, not words.', hi: 'आज आपका शरीर कैसा महसूस कर रहा है, चित्र बनाएँ — शब्द नहीं, रंग।' },
  { en: 'Write a letter to your younger self about her first period.', hi: 'अपने छोटे रूप को उसके पहले पीरियड के बारे में एक चिट्ठी लिखें।' },
  { en: 'Draw a place where you feel completely safe.', hi: 'वह जगह बनाएँ जहाँ आप पूरी तरह सुरक्षित महसूस करती हैं।' },
  { en: 'List 5 things your body did for you this week.', hi: '5 चीज़ें लिखें जो इस हफ़्ते आपके शरीर ने आपके लिए कीं।' },
  { en: 'Doodle your mood as weather — sunny, cloudy, stormy?', hi: 'अपने मूड को मौसम की तरह बनाएँ — धूप, बादल, तूफ़ान?' },
  { en: 'Write what you wish people understood about your periods, PCOS or menopause.', hi: 'लिखें कि आप चाहती हैं लोग आपके पीरियड, PCOS या मेनोपॉज़ के बारे में क्या समझें।' },
];
const KEY = 'vj_creative_notes';

export default function Creative() {
  const t = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [color, setColor] = useState(COLORS[1]);
  const [size, setSize] = useState(6);
  const [eraser, setEraser] = useState(false);
  const [prompt, setPrompt] = useState(() => Math.floor(Math.random() * PROMPTS.length));
  const [text, setText] = useState(() => localStorage.getItem(KEY) ?? '');
  const lang = useApp((s) => s.lang);

  useEffect(() => {
    const c = canvas.current!;
    const ratio = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    c.width = rect.width * ratio;
    c.height = rect.height * ratio;
    const ctx = c.getContext('2d')!;
    ctx.scale(ratio, ratio);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, rect.width, rect.height);
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const down = (e: React.PointerEvent) => {
    drawing.current = true;
    canvas.current!.setPointerCapture(e.pointerId);
    const ctx = canvas.current!.getContext('2d')!;
    const [x, y] = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = canvas.current!.getContext('2d')!;
    const [x, y] = pos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = eraser ? '#FFFFFF' : color;
    ctx.lineWidth = eraser ? size * 3 : size;
    ctx.lineTo(x, y);
    ctx.stroke();
  };
  const clear = () => {
    const c = canvas.current!;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);
  };

  return (
    <div>
      <Link to="/wellness" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700"><ArrowLeft className="size-4" /> {t('Wellness', 'वेलनेस')}</Link>
      <PageHeader eyebrow={t('Creative space', 'रचनात्मक कोना')} title={t('Express, don\'t impress', 'दिखाने के लिए नहीं, कहने के लिए')} subtitle={t('No skill needed. Drawing and free writing help process feelings that are hard to put into words.', 'कोई हुनर ज़रूरी नहीं। चित्र और खुला लेखन उन भावनाओं को समझने में मदद करते हैं जिन्हें शब्दों में कहना मुश्किल हो।')} />
      <Card className="mb-5 flex flex-col gap-3 bg-saffron-50/70 p-5 sm:flex-row sm:items-center">
        <div className="flex-1">
          <div className="text-xs font-bold uppercase tracking-wider text-saffron-600">{t('Today\'s prompt', 'आज का संकेत')}</div>
          <div className="font-display text-xl font-bold">{PROMPTS[prompt][lang]}</div>
        </div>
        <Button size="sm" variant="secondary" icon={<Shuffle className="size-4" />} onClick={() => setPrompt((p) => (p + 1) % PROMPTS.length)}>{t('New prompt', 'नया संकेत')}</Button>
      </Card>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {COLORS.map((c) => (
              <button key={c} onClick={() => { setColor(c); setEraser(false); }} className={clsx('size-8 rounded-full ring-offset-2 transition', color === c && !eraser && 'ring-2 ring-ink')} style={{ background: c }} aria-label={`Colour ${c}`} />
            ))}
            <input type="range" min={2} max={24} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-24 accent-teal-700" aria-label="Brush size" />
            <button onClick={() => setEraser((x) => !x)} className={clsx('chip', eraser && 'chip-on')}><Eraser className="size-4" /> {t('Eraser', 'रबर')}</button>
            <span className="flex-1" />
            <button onClick={clear} className="chip"><Trash2 className="size-4" /> {t('Clear', 'साफ़')}</button>
            <button
              onClick={() => {
                const a = document.createElement('a');
                a.download = 'vijayaa-drawing.png';
                a.href = canvas.current!.toDataURL('image/png');
                a.click();
              }}
              className="chip chip-on"
            >
              <Download className="size-4" /> {t('Save', 'सहेजें')}
            </button>
          </div>
          <canvas ref={canvas} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drawing.current = false)} onPointerLeave={() => (drawing.current = false)} className="h-[26rem] w-full touch-none rounded-2xl border border-line bg-white" />
        </Card>
        <Card className="flex flex-col p-5">
          <div className="font-display text-xl font-bold">{t('Free writing', 'खुला लेखन')}</div>
          <p className="mb-3 text-sm text-muted">{t('Write without stopping for 5 minutes. Saved only on this device.', '5 मिनट बिना रुके लिखें। सिर्फ़ इस डिवाइस पर सहेजा जाता है।')}</p>
          <textarea className="field min-h-72 flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Let it flow…', 'बहने दें…')} />
          <Button
            className="mt-3"
            variant="secondary"
            icon={<Save className="size-4" />}
            onClick={() => {
              localStorage.setItem(KEY, text);
              toast.success(t('Saved on this device', 'इस डिवाइस पर सहेजा गया'));
            }}
          >
            {t('Save writing', 'लेखन सहेजें')}
          </Button>
        </Card>
      </div>
    </div>
  );
}
