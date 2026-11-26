import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LocateFixed, MapPin, Check } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../lib/api';
import { useApp, useT } from '../store/app';
import { Button, Card, ErrorNote, Field } from '../components/ui';
import { CONDITIONS, INDIAN_STATES, STAGES, todayISO } from '../lib/constants';
import type { AreaType, LifeStage, User } from '../lib/types';

function suggestStage(age: number): LifeStage {
  if (age < 13) return 'PRE_MENARCHE';
  if (age >= 52) return 'MENOPAUSE';
  if (age >= 42) return 'PERIMENOPAUSE';
  return 'MENSTRUATING';
}

const GOALS = [
  { id: 'TRACK_PERIOD', en: 'Track my period & symptoms', hi: 'पीरियड और लक्षण ट्रैक करना', emoji: '📅' },
  { id: 'LEARN', en: 'Learn about my body', hi: 'अपने शरीर के बारे में सीखना', emoji: '📚' },
  { id: 'MENTAL_WELLNESS', en: 'Feel calmer & happier', hi: 'शांत और ख़ुश महसूस करना', emoji: '🧘‍♀️' },
  { id: 'FIND_DOCTOR', en: 'Find a doctor I trust', hi: 'भरोसेमंद डॉक्टर खोजना', emoji: '🩺' },
  { id: 'COMMUNITY', en: 'Talk to people like me', hi: 'मेरे जैसे लोगों से बात करना', emoji: '💬' },
  { id: 'VOLUNTEER', en: 'Help others in my area', hi: 'अपने इलाक़े में दूसरों की मदद', emoji: '🙌' },
];

export default function Onboarding() {
  const t = useT();
  const { lang, setLang, user, setUser } = useApp();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState<number | ''>(user?.profile?.age ?? '');
  const [stage, setStage] = useState<LifeStage>(user?.profile?.lifeStage ?? 'MENSTRUATING');
  const [stageTouched, setStageTouched] = useState(false);
  const [conditions, setConditions] = useState<string[]>([]);
  const [lastPeriod, setLastPeriod] = useState('');
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [loc, setLoc] = useState<{ lat?: number; lng?: number; city: string; district: string; state: string; areaType: AreaType; label?: string }>({ city: '', district: '', state: '', areaType: 'UNKNOWN' });
  const [locating, setLocating] = useState(false);
  const [goals, setGoals] = useState<string[]>(['TRACK_PERIOD', 'LEARN']);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const tracksPeriods = !['PRE_MENARCHE', 'SUPPORTER', 'MENOPAUSE', 'PREGNANT_POSTPARTUM'].includes(stage);
  const steps = [t('Language', 'भाषा'), t('About you', 'आपके बारे में'), t('Your health', 'आपका स्वास्थ्य'), t('Location', 'स्थान'), t('Goals', 'लक्ष्य')];

  async function locate() {
    if (!('geolocation' in navigator)) return setError(new Error(t('Location is not available on this device. Please choose your state below.', 'इस डिवाइस पर लोकेशन उपलब्ध नहीं। कृपया नीचे राज्य चुनें।')));
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude: lat, longitude: lng } = pos.coords;
          const r = await api.post<{ geo: { areaType: AreaType; city: string | null; district: string | null; state: string | null; displayName: string | null } }>('/profile/locate', { lat, lng });
          setLoc({ lat, lng, city: r.geo.city ?? '', district: r.geo.district ?? '', state: r.geo.state ?? '', areaType: r.geo.areaType, label: r.geo.displayName ?? undefined });
        } catch (e) {
          setError(e);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setError(new Error(t('We couldn\'t get your location. You can type your town below instead.', 'लोकेशन नहीं मिल सकी। आप नीचे अपना शहर/गाँव लिख सकती हैं।')));
      },
      { timeout: 12000, maximumAge: 600000 },
    );
  }

  async function finish() {
    setSaving(true);
    setError(null);
    try {
      await api.put('/profile', {
        age: age === '' ? null : age,
        lifeStage: stage,
        conditions,
        cycleLength,
        periodLength,
        lastPeriodStart: tracksPeriods && lastPeriod ? lastPeriod : null,
        city: loc.city || null,
        district: loc.district || null,
        state: loc.state || null,
        lat: loc.lat ?? null,
        lng: loc.lng ?? null,
        ...(loc.areaType !== 'UNKNOWN' ? { areaType: loc.areaType } : {}),
        goals,
        language: lang,
        completeOnboarding: true,
      });
      const me = await api.get<{ user: User }>('/auth/me');
      setUser(me.user);
      nav('/home', { replace: true });
    } catch (e) {
      setError(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex-1">
            <div className={clsx('h-1.5 rounded-full transition', i <= step ? 'bg-teal-600' : 'bg-line')} />
            <div className={clsx('mt-1.5 hidden text-xs font-bold sm:block', i === step ? 'text-teal-700' : 'text-muted')}>{s}</div>
          </div>
        ))}
      </div>
      <Card className="animate-fade-up p-6 sm:p-8">
        {step === 0 && (
          <div>
            <h1 className="text-3xl font-bold">{t(`Namaste${user ? `, ${user.name.split(' ')[0]}` : ''}! 🌸`, `नमस्ते${user ? ` ${user.name.split(' ')[0]}` : ''}! 🌸`)}</h1>
            <p className="mt-2 text-muted">{t('Let\'s set up Vijayaa for you. Which language do you prefer?', 'आइए विजया को आपके लिए तैयार करें। आप कौन सी भाषा पसंद करती हैं?')}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { id: 'en' as const, label: 'English', sub: 'Continue in English' },
                { id: 'hi' as const, label: 'हिंदी', sub: 'हिंदी में जारी रखें' },
              ].map((o) => (
                <button key={o.id} onClick={() => setLang(o.id)} className={clsx('rounded-2xl border p-5 text-left transition', lang === o.id ? 'border-teal-700 bg-teal-50 ring-2 ring-teal-100' : 'border-line hover:border-teal-200')}>
                  <div className="font-display text-2xl font-bold">{o.label}</div>
                  <div className="text-sm text-muted">{o.sub}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h1 className="text-3xl font-bold">{t('A little about you', 'अपने बारे में थोड़ा')}</h1>
            <p className="mt-2 text-muted">{t('This helps us show the right information. You can change it anytime.', 'इससे हम सही जानकारी दिखा पाते हैं। आप इसे कभी भी बदल सकती हैं।')}</p>
            <div className="mt-5 max-w-40">
              <Field label={t('Your age', 'आपकी उम्र')}>
                <input
                  className="field"
                  type="number"
                  min={8}
                  max={100}
                  value={age}
                  onChange={(e) => {
                    const v = e.target.value === '' ? '' : Number(e.target.value);
                    setAge(v);
                    if (v !== '' && !stageTouched) setStage(suggestStage(v));
                  }}
                />
              </Field>
            </div>
            <div className="mt-5">
              <span className="label">{t('Which best describes you right now?', 'अभी आपको सबसे अच्छा क्या बताता है?')}</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {STAGES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setStage(s.id);
                      setStageTouched(true);
                    }}
                    className={clsx('flex items-start gap-3 rounded-2xl border p-3.5 text-left transition', stage === s.id ? 'border-teal-700 bg-teal-50 ring-2 ring-teal-100' : 'border-line hover:border-teal-200')}
                  >
                    <span className="text-2xl">{s.emoji}</span>
                    <span>
                      <span className="block font-bold">{s[lang]}</span>
                      <span className="block text-xs text-muted">{lang === 'hi' ? s.descHi : s.descEn}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="text-3xl font-bold">{t('Your health', 'आपका स्वास्थ्य')}</h1>
            <p className="mt-2 text-muted">{t('All optional, and always private.', 'सब वैकल्पिक, और हमेशा निजी।')}</p>
            {stage !== 'SUPPORTER' && stage !== 'PRE_MENARCHE' && (
              <div className="mt-5">
                <span className="label">{t('Any diagnosed conditions?', 'कोई निदान की गई स्थिति?')}</span>
                <div className="flex flex-wrap gap-2">
                  {CONDITIONS.map((c) => (
                    <button key={c.id} onClick={() => setConditions((xs) => (xs.includes(c.id) ? xs.filter((x) => x !== c.id) : [...xs, c.id]))} className={clsx('chip', conditions.includes(c.id) && 'chip-on')}>
                      {conditions.includes(c.id) && <Check className="size-3.5" />}
                      {c[lang]}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {tracksPeriods && (
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <Field label={t('Last period started', 'पिछला पीरियड कब शुरू हुआ')}>
                  <input className="field" type="date" max={todayISO()} value={lastPeriod} onChange={(e) => setLastPeriod(e.target.value)} />
                </Field>
                <Field label={t('Usual cycle (days)', 'सामान्य चक्र (दिन)')} hint={t('Not sure? Leave 28', 'पता नहीं? 28 रहने दें')}>
                  <input className="field" type="number" min={15} max={90} value={cycleLength} onChange={(e) => setCycleLength(Number(e.target.value))} />
                </Field>
                <Field label={t('Period lasts (days)', 'पीरियड कितने दिन')}>
                  <input className="field" type="number" min={1} max={15} value={periodLength} onChange={(e) => setPeriodLength(Number(e.target.value))} />
                </Field>
              </div>
            )}
            {stage === 'PRE_MENARCHE' && (
              <div className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm">
                {t('Your first period is a normal, healthy part of growing up. We\'ll help you get ready — with a simple guide, a period kit checklist and Sakhi to answer any question.', 'पहला पीरियड बड़े होने का सामान्य, स्वस्थ हिस्सा है। हम आपको तैयार होने में मदद करेंगे — आसान गाइड, पीरियड किट की सूची और हर सवाल के लिए सखी के साथ।')}
              </div>
            )}
            {stage === 'SUPPORTER' && (
              <div className="mt-5 rounded-2xl bg-sky-50 p-4 text-sm">
                {t('Thank you for wanting to support someone! We\'ll show you lessons for supporters, myth-busting and ways to volunteer.', 'किसी का साथ देने की चाह के लिए धन्यवाद! हम आपको साथियों के लिए पाठ, मिथक-तोड़ और स्वयंसेवा के तरीके दिखाएँगे।')}
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 className="text-3xl font-bold">{t('Where are you?', 'आप कहाँ हैं?')}</h1>
            <p className="mt-2 text-muted">{t('So we can show doctors, health centres, ASHA didis and pad drives near you — and switch on low-data mode where internet is slow.', 'ताकि हम आपके पास के डॉक्टर, स्वास्थ्य केंद्र, आशा दीदी और पैड ड्राइव दिखा सकें — और धीमे इंटरनेट पर कम-डेटा मोड चालू कर सकें।')}</p>
            <Button className="mt-5" variant="secondary" onClick={locate} loading={locating} icon={<LocateFixed className="size-4 text-teal-700" />}>
              {t('Use my current location', 'मेरी वर्तमान लोकेशन इस्तेमाल करें')}
            </Button>
            {loc.label && (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-teal-50 p-3 text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-teal-700" />
                <span>{loc.label}</span>
              </div>
            )}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <Field label={t('State', 'राज्य')}>
                <select className="field" value={loc.state} onChange={(e) => setLoc({ ...loc, state: e.target.value })}>
                  <option value="">{t('Choose…', 'चुनें…')}</option>
                  {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label={t('District', 'ज़िला')}>
                <input className="field" value={loc.district} onChange={(e) => setLoc({ ...loc, district: e.target.value })} />
              </Field>
              <Field label={t('City / town / village', 'शहर / क़स्बा / गाँव')}>
                <input className="field" value={loc.city} onChange={(e) => setLoc({ ...loc, city: e.target.value, ...(loc.lat ? {} : { areaType: 'UNKNOWN' }) })} />
              </Field>
            </div>
            <p className="mt-3 text-xs text-muted">{t('Your exact location is never shown to anyone.', 'आपकी सटीक लोकेशन कभी किसी को नहीं दिखाई जाती।')}</p>
          </div>
        )}

        {step === 4 && (
          <div>
            <h1 className="text-3xl font-bold">{t('What would help you most?', 'आपकी सबसे ज़्यादा मदद क्या करेगा?')}</h1>
            <p className="mt-2 text-muted">{t('Pick as many as you like.', 'जितने चाहें चुनें।')}</p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {GOALS.map((g) => (
                <button key={g.id} onClick={() => setGoals((xs) => (xs.includes(g.id) ? xs.filter((x) => x !== g.id) : [...xs, g.id]))} className={clsx('flex items-center gap-3 rounded-2xl border p-3.5 text-left transition', goals.includes(g.id) ? 'border-teal-700 bg-teal-50' : 'border-line hover:border-teal-200')}>
                  <span className="text-2xl">{g.emoji}</span>
                  <span className="font-bold">{g[lang]}</span>
                  {goals.includes(g.id) && <Check className="ml-auto size-4 text-teal-700" />}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6">
          <ErrorNote error={error} />
        </div>
        <div className="mt-6 flex items-center justify-between">
          <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} icon={<ArrowLeft className="size-4" />}>
            {t('Back', 'पीछे')}
          </Button>
          {step < steps.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} icon={<ArrowRight className="size-4" />}>
              {t('Continue', 'आगे')}
            </Button>
          ) : (
            <Button onClick={finish} loading={saving} variant="rose" icon={<Check className="size-4" />}>
              {t('Start my journey', 'मेरी यात्रा शुरू करें')}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
