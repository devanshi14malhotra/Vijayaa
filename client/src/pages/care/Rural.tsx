import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Phone, HeartHandshake, Landmark, PhoneCall, Package, ExternalLink, ChevronDown, Wifi, MapPin } from 'lucide-react';
import clsx from 'clsx';
import { api, qs } from '../../lib/api';
import { useApp, usePick, useT } from '../../store/app';
import { Badge, Button, Card, ErrorNote, Field, LinkButton, Modal, PageHeader, SampleTag, Segmented, Spinner, toast } from '../../components/ui';
import { INDIAN_STATES, fmtDate } from '../../lib/constants';

interface Asha { id: string; name: string; role: string; phone: string; village: string; district: string; state: string; languages: string[]; isSample: boolean }
interface Scheme { id: string; nameEn: string; nameHi: string; descEn: string; descHi: string; eligibilityEn: string; eligibilityHi: string; howEn: string; howHi: string; link: string | null; tags: string[] }
interface Helpline { id: string; nameEn: string; nameHi: string; number: string; descEn: string; descHi: string; urgent: boolean }
interface Callback { id: string; topic: string; status: string; createdAt: string; asha: { name: string; phone: string } | null }

export default function Rural() {
  const t = useT();
  const pick = usePick();
  const { lang, user, lowData, setLowData, setUser } = useApp();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'asha' | 'schemes' | 'helplines'>('asha');
  const [state, setState] = useState(user?.profile?.state ?? '');
  const [district, setDistrict] = useState(user?.profile?.district ?? '');
  const [callFor, setCallFor] = useState<Asha | null | 'any'>(null);
  const [open, setOpen] = useState<string | null>(null);

  const asha = useQuery({ queryKey: ['asha', state, district], queryFn: () => api.get<{ workers: Asha[] }>(`/care/asha${qs({ state, district })}`), enabled: tab === 'asha' });
  const schemes = useQuery({ queryKey: ['schemes'], queryFn: () => api.get<{ schemes: Scheme[] }>('/content/schemes'), enabled: tab === 'schemes' });
  const helplines = useQuery({ queryKey: ['helplines'], queryFn: () => api.get<{ helplines: Helpline[] }>('/content/helplines'), enabled: tab === 'helplines' });
  const mine = useQuery({ queryKey: ['callbacks-mine'], queryFn: () => api.get<{ callbacks: Callback[] }>('/care/asha/callbacks/mine'), enabled: !!user });

  return (
    <div>
      <PageHeader
        eyebrow={t('Rural help', 'ग्रामीण मदद')}
        title={t('Help close to home', 'घर के पास मदद')}
        subtitle={t('Connect with your ASHA didi or ANM, learn about free government schemes, and get pads delivered — all free.', 'अपनी आशा दीदी या ANM से जुड़ें, मुफ़्त सरकारी योजनाओं के बारे में जानें, और पैड मँगवाएँ — सब मुफ़्त।')}
        action={<LinkButton to="/outreach/request" variant="rose" icon={<Package className="size-4" />}>{t('Request free pads', 'मुफ़्त पैड माँगें')}</LinkButton>}
      />

      <Card className="mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Wifi className="mt-0.5 size-5 text-teal-700" />
          <div>
            <div className="font-bold">{t('Slow internet?', 'धीमा इंटरनेट?')}</div>
            <div className="text-sm text-muted">{t('Low-data mode skips maps and animations, and your logs save offline.', 'कम-डेटा मोड नक्शे और एनिमेशन छोड़ देता है, और आपके लॉग ऑफ़लाइन सहेजे जाते हैं।')}</div>
          </div>
        </div>
        <Button
          variant={lowData ? 'primary' : 'secondary'}
          size="sm"
          onClick={async () => {
            setLowData(!lowData);
            if (user) {
              const r = await api.patch<{ user: typeof user }>('/auth/me', { lowDataMode: !lowData }).catch(() => null);
              if (r) setUser(r.user);
            }
          }}
        >
          {lowData ? t('Low-data mode: ON', 'कम-डेटा मोड: चालू') : t('Turn on low-data mode', 'कम-डेटा मोड चालू करें')}
        </Button>
      </Card>

      <Segmented
        className="mb-5"
        value={tab}
        onChange={setTab}
        options={[
          { id: 'asha', label: <span className="inline-flex items-center gap-1.5"><HeartHandshake className="size-4" />{t('ASHA / ANM', 'आशा / ANM')}</span> },
          { id: 'schemes', label: <span className="inline-flex items-center gap-1.5"><Landmark className="size-4" />{t('Govt schemes', 'सरकारी योजनाएँ')}</span> },
          { id: 'helplines', label: <span className="inline-flex items-center gap-1.5"><Phone className="size-4" />{t('Helplines', 'हेल्पलाइन')}</span> },
        ]}
      />

      {tab === 'asha' && (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="mb-4 flex flex-col gap-2 sm:flex-row">
              <select className="field" value={state} onChange={(e) => setState(e.target.value)} aria-label={t('State', 'राज्य')}>
                <option value="">{t('All states', 'सभी राज्य')}</option>
                {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <input className="field" placeholder={t('District', 'ज़िला')} value={district} onChange={(e) => setDistrict(e.target.value)} />
            </div>
            {asha.isLoading && <Spinner />}
            <div className="space-y-3">
              {asha.data?.workers.map((w) => (
                <Card key={w.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 font-bold">{w.name} <Badge tone="saffron">{w.role}</Badge><SampleTag show={w.isSample} /></div>
                    <div className="mt-0.5 flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" />{w.village}, {w.district}, {w.state}</div>
                    <div className="text-xs text-muted">{w.languages.join(', ')}</div>
                  </div>
                  <div className="flex gap-2">
                    {!w.isSample && <a href={`tel:${w.phone}`} className="chip"><Phone className="size-4" />{t('Call', 'कॉल')}</a>}
                    <Button size="sm" onClick={() => (user ? setCallFor(w) : (window.location.href = '/login?next=/rural'))} icon={<PhoneCall className="size-4" />}>{t('Request call-back', 'कॉल-बैक माँगें')}</Button>
                  </div>
                </Card>
              ))}
              {asha.data?.workers.length === 0 && (
                <Card className="p-6 text-center">
                  <p className="font-semibold">{t('No health worker listed for this area yet.', 'इस क्षेत्र के लिए अभी कोई स्वास्थ्य कार्यकर्ता सूचीबद्ध नहीं।')}</p>
                  <p className="mt-1 text-sm text-muted">{t('Send a request anyway — a health worker in your district will see it.', 'फिर भी अनुरोध भेजें — आपके ज़िले की स्वास्थ्य कार्यकर्ता इसे देखेंगी।')}</p>
                  <Button className="mt-3" size="sm" onClick={() => (user ? setCallFor('any') : (window.location.href = '/login?next=/rural'))}>{t('Request a call-back', 'कॉल-बैक माँगें')}</Button>
                </Card>
              )}
            </div>
          </div>
          <div className="space-y-4">
            <Card className="bg-saffron-50/70 p-5">
              <div className="font-display text-lg font-bold">{t('Who is an ASHA didi?', 'आशा दीदी कौन हैं?')}</div>
              <p className="mt-1 text-sm">{t('Accredited Social Health Activists are trained women from your own village who help with periods, pregnancy, contraception, iron tablets, vaccines and reaching the PHC — for free.', 'मान्यता प्राप्त सामाजिक स्वास्थ्य कार्यकर्ता आपके ही गाँव की प्रशिक्षित महिलाएँ हैं जो पीरियड, गर्भावस्था, गर्भनिरोध, आयरन गोलियाँ, टीके और PHC तक पहुँचने में मुफ़्त मदद करती हैं।')}</p>
            </Card>
            {user && (mine.data?.callbacks.length ?? 0) > 0 && (
              <Card className="p-5">
                <div className="mb-2 font-bold">{t('Your requests', 'आपके अनुरोध')}</div>
                <ul className="space-y-2 text-sm">
                  {mine.data!.callbacks.map((c) => (
                    <li key={c.id} className="rounded-xl bg-cream p-3">
                      <div className="flex items-center justify-between">
                        <Badge tone={c.status === 'OPEN' ? 'saffron' : c.status === 'FULFILLED' ? 'green' : 'teal'}>{{ OPEN: t('Waiting', 'प्रतीक्षा'), CLAIMED: t('Will call soon', 'जल्द कॉल'), FULFILLED: t('Done', 'हो गया'), CANCELLED: t('Cancelled', 'रद्द') }[c.status]}</Badge>
                        <span className="text-xs text-muted">{fmtDate(c.createdAt, lang)}</span>
                      </div>
                      <p className="mt-1">{c.topic}</p>
                      {c.asha && <p className="text-xs text-muted">{c.asha.name}</p>}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        </div>
      )}

      {tab === 'schemes' && (
        <div className="space-y-3">
          {schemes.isLoading && <Spinner />}
          {schemes.data?.schemes.map((s) => (
            <Card key={s.id} className="overflow-hidden">
              <button onClick={() => setOpen(open === s.id ? null : s.id)} className="flex w-full items-start justify-between gap-3 p-5 text-left">
                <div>
                  <div className="font-display text-lg font-bold">{pick(s, 'name')}</div>
                  <p className="mt-1 text-sm text-muted">{pick(s, 'desc')}</p>
                </div>
                <ChevronDown className={clsx('mt-1 size-5 shrink-0 transition', open === s.id && 'rotate-180')} />
              </button>
              {open === s.id && (
                <div className="grid gap-4 border-t border-line bg-cream/60 p-5 sm:grid-cols-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-teal-700">{t('Who can get it', 'कौन ले सकता है')}</div>
                    <p className="mt-1 text-sm">{pick(s, 'eligibility')}</p>
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-teal-700">{t('How to get it', 'कैसे लें')}</div>
                    <p className="mt-1 text-sm">{pick(s, 'how')}</p>
                  </div>
                  {s.link && (
                    <a href={s.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-teal-700">
                      {t('Official website', 'आधिकारिक वेबसाइट')} <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              )}
            </Card>
          ))}
          <p className="text-xs text-muted">{t('Scheme details and amounts change by state and over time — confirm with your ASHA, Anganwadi or PHC.', 'योजना का विवरण और राशि राज्य और समय के अनुसार बदलती है — अपनी आशा, आंगनवाड़ी या PHC से पुष्टि करें।')}</p>
        </div>
      )}

      {tab === 'helplines' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {helplines.isLoading && <Spinner />}
          {helplines.data?.helplines.map((h) => (
            <a key={h.id} href={`tel:${h.number}`} className={clsx('card flex items-center justify-between gap-3 p-4 transition hover:shadow-lift', h.urgent && 'border-red-200')}>
              <div>
                <div className="font-bold">{pick(h, 'name')}</div>
                <div className="text-sm text-muted">{pick(h, 'desc')}</div>
              </div>
              <span className={clsx('flex shrink-0 items-center gap-1.5 text-xl font-extrabold', h.urgent ? 'text-red-700' : 'text-teal-700')}><Phone className="size-4" />{h.number}</span>
            </a>
          ))}
        </div>
      )}

      <CallbackModal target={callFor} onClose={() => setCallFor(null)} onDone={() => qc.invalidateQueries({ queryKey: ['callbacks-mine'] })} />
      <p className="mt-8 text-center text-sm text-muted"><Link to="/care" className="font-bold text-teal-700">{t('Find the nearest PHC or ₹1 pad centre on the map →', 'नक्शे पर नज़दीकी PHC या ₹1 पैड केंद्र खोजें →')}</Link></p>
    </div>
  );
}

function CallbackModal({ target, onClose, onDone }: { target: Asha | null | 'any'; onClose: () => void; onDone: () => void }) {
  const t = useT();
  const user = useApp((s) => s.user);
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [topic, setTopic] = useState('');
  const [time, setTime] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const topics = [t('Period problems', 'पीरियड की समस्या'), t('Need pads', 'पैड चाहिए'), t('Pregnancy', 'गर्भावस्था'), t('Contraception', 'गर्भनिरोध'), t('Iron tablets / weakness', 'आयरन गोली / कमज़ोरी'), t('Menopause', 'मेनोपॉज़')];
  return (
    <Modal open={!!target} onClose={onClose} title={t('Request a call-back', 'कॉल-बैक माँगें')}>
      <div className="space-y-4">
        {target && target !== 'any' && <p className="text-sm text-muted">{t('To:', 'किसे:')} <b>{target.name}</b> ({target.role}, {target.village})</p>}
        <Field label={t('Your phone number', 'आपका फ़ोन नंबर')}>
          <input className="field" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <div>
          <span className="label">{t('What do you need help with?', 'किस बारे में मदद चाहिए?')}</span>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {topics.map((x) => <button key={x} onClick={() => setTopic(x)} className={clsx('chip !text-xs', topic === x && 'chip-on')}>{x}</button>)}
          </div>
          <textarea className="field" rows={2} value={topic} onChange={(e) => setTopic(e.target.value)} />
        </div>
        <Field label={t('Best time to call (optional)', 'कॉल का सही समय (वैकल्पिक)')}>
          <input className="field" value={time} onChange={(e) => setTime(e.target.value)} placeholder={t('e.g. after 5 pm', 'जैसे शाम 5 बजे के बाद')} />
        </Field>
        <ErrorNote error={error} />
        <Button
          className="w-full"
          loading={busy}
          disabled={phone.trim().length < 10 || topic.trim().length < 3}
          onClick={async () => {
            setBusy(true);
            setError(null);
            try {
              await api.post('/care/asha/callback', { ashaId: target && target !== 'any' ? target.id : undefined, phone, topic, preferredTime: time || undefined });
              toast.success(t('Request sent. A health worker will call you soon 💛', 'अनुरोध भेजा गया। स्वास्थ्य कार्यकर्ता जल्द कॉल करेंगी 💛'));
              onDone();
              onClose();
            } catch (e) {
              setError(e);
            } finally {
              setBusy(false);
            }
          }}
        >
          {t('Send request', 'अनुरोध भेजें')}
        </Button>
      </div>
    </Modal>
  );
}
