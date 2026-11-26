import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, ShieldCheck, Lock, Send, Copy } from 'lucide-react';
import clsx from 'clsx';
import { api, qs } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, Empty, ErrorNote, Field, PageHeader, Segmented, Spinner, toast } from '../../components/ui';
import { timeAgo } from '../../lib/constants';

interface QA { id: string; body: string; category: string; createdAt: string; status?: string; answers: { id?: string; body: string; createdAt?: string; expert: { name: string; title?: string } }[] }

export default function Ask() {
  const t = useT();
  const { lang, user } = useApp();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as 'browse' | 'ask' | 'mine') ?? 'browse';
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Periods');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [trackId, setTrackId] = useState('');
  const [tracked, setTracked] = useState<QA | null>(null);

  const list = useQuery({ queryKey: ['qa', cat, q], queryFn: () => api.get<{ questions: QA[]; categories: string[] }>(`/qa${qs({ category: cat, q })}`) });
  const mine = useQuery({ queryKey: ['qa-mine'], queryFn: () => api.get<{ questions: QA[] }>('/qa/mine'), enabled: !!user && tab === 'mine' });
  const cats = list.data?.categories ?? ['Periods', 'PCOS', 'Sexual Health', 'Fertility', 'Pregnancy', 'Menopause', 'Mental Health', 'Hygiene', 'Nutrition', 'Other'];

  const card = (x: QA) => (
    <Card key={x.id} className="p-5">
      <div className="flex items-center gap-2 text-xs font-semibold text-muted">
        <Lock className="size-3.5" /> {t('Anonymous', 'गुमनाम')} · {x.id} · {timeAgo(x.createdAt, lang)}
        <Badge tone="violet" className="ml-auto">{x.category}</Badge>
      </div>
      <p className="mt-2 font-display text-lg font-bold leading-snug">{x.body}</p>
      {x.status && x.status !== 'APPROVED' && <Badge tone="saffron" className="mt-2">{x.status === 'PENDING' ? t('Being reviewed', 'समीक्षा में') : t('Not published', 'प्रकाशित नहीं')}</Badge>}
      {x.answers.length === 0 && x.status === 'APPROVED' && <p className="mt-2 text-sm text-muted">{t('Waiting for an expert — usually within 24–48 hours.', 'विशेषज्ञ का इंतज़ार — आमतौर पर 24–48 घंटे में।')}</p>}
      {x.answers.map((a, i) => (
        <div key={a.id ?? i} className="mt-3 rounded-2xl bg-teal-50 p-4">
          <div className="mb-1 flex items-center gap-1.5 text-sm font-bold text-teal-800"><ShieldCheck className="size-4" />{a.expert.name}{a.expert.title && <span className="font-semibold text-teal-700">· {a.expert.title}</span>}</div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{a.body}</p>
        </div>
      ))}
    </Card>
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow={t('Ask an expert', 'विशेषज्ञ से पूछें')} title={t('No question is too embarrassing', 'कोई सवाल शर्मनाक नहीं')} subtitle={t('Ask anonymously — no account needed. Verified doctors and health workers answer, and answers are published for everyone to learn.', 'गुमनाम रूप से पूछें — खाता ज़रूरी नहीं। सत्यापित डॉक्टर और स्वास्थ्य कार्यकर्ता जवाब देते हैं, और जवाब सबके सीखने के लिए प्रकाशित होते हैं।')} />
      <Segmented
        className="mb-5"
        value={tab}
        onChange={(v) => setParams({ tab: v }, { replace: true })}
        options={[{ id: 'browse', label: t('Answered questions', 'जवाब दिए गए सवाल') }, { id: 'ask', label: t('Ask a question', 'सवाल पूछें') }, { id: 'mine', label: t('My questions', 'मेरे सवाल') }]}
      />

      {tab === 'browse' && (
        <>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <label className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input className="field pl-10" placeholder={t('Search answered questions', 'जवाब दिए सवाल खोजें')} value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
          </div>
          <div className="mb-5 flex flex-wrap gap-2">
            {['All', ...cats].map((c) => <button key={c} onClick={() => setCat(c)} className={clsx('chip', cat === c && 'chip-on')}>{c === 'All' ? t('All', 'सभी') : c}</button>)}
          </div>
          {list.isLoading ? <Spinner /> : list.data?.questions.length === 0 ? <Empty title={t('No answered questions yet', 'अभी कोई जवाब नहीं')} /> : <div className="space-y-3">{list.data?.questions.map(card)}</div>}
        </>
      )}

      {tab === 'ask' && (
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Card className="p-6">
            {submitted ? (
              <div className="text-center">
                <div className="text-5xl">💌</div>
                <h2 className="mt-2 text-2xl font-bold">{t('Question received!', 'सवाल मिल गया!')}</h2>
                <p className="mt-1 text-muted">{t('Save this private ID to check for your answer later:', 'जवाब बाद में देखने के लिए यह निजी ID सहेजें:')}</p>
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(submitted);
                    toast.success(t('Copied', 'कॉपी हुआ'));
                  }}
                  className="mx-auto mt-3 flex items-center gap-2 rounded-2xl bg-saffron-100 px-5 py-3 font-mono text-2xl font-extrabold"
                >
                  {submitted} <Copy className="size-4" />
                </button>
                <Button className="mt-5" variant="secondary" onClick={() => setSubmitted(null)}>{t('Ask another', 'एक और पूछें')}</Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Field label={t('Topic', 'विषय')}>
                  <select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
                    {cats.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label={t('Your question', 'आपका सवाल')} hint={t('Don\'t include your name, phone or address.', 'अपना नाम, फ़ोन या पता न लिखें।')}>
                  <textarea className="field min-h-40" value={body} onChange={(e) => setBody(e.target.value)} maxLength={1500} placeholder={t('Type in Hindi or English…', 'हिंदी या अंग्रेज़ी में लिखें…')} />
                </Field>
                <ErrorNote error={error} />
                <Button
                  className="w-full"
                  loading={busy}
                  disabled={body.trim().length < 10}
                  icon={<Send className="size-4" />}
                  onClick={async () => {
                    setBusy(true);
                    setError(null);
                    try {
                      const r = await api.post<{ id: string }>('/qa', { body, category, language: lang });
                      setSubmitted(r.id);
                      setBody('');
                      qc.invalidateQueries({ queryKey: ['qa-mine'] });
                    } catch (e) {
                      setError(e);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {t('Submit anonymously', 'गुमनाम रूप से भेजें')}
                </Button>
              </div>
            )}
          </Card>
          <div className="space-y-4">
            <Card className="p-5">
              <div className="flex items-center gap-2 font-bold"><Lock className="size-4 text-teal-700" />{t('How privacy works', 'गोपनीयता कैसे काम करती है')}</div>
              <ul className="mt-2 space-y-1.5 text-sm text-ink/80">
                <li>• {t('Your question gets a random ID, never your name.', 'आपके सवाल को एक रैंडम ID मिलती है, आपका नाम कभी नहीं।')}</li>
                <li>• {t('It\'s screened for safety, then answered by a verified expert.', 'सुरक्षा के लिए जाँचा जाता है, फिर सत्यापित विशेषज्ञ जवाब देते हैं।')}</li>
                <li>• {t('Need an answer right now? Ask Sakhi instantly.', 'अभी जवाब चाहिए? सखी से तुरंत पूछें।')}</li>
              </ul>
            </Card>
            <Card className="p-5">
              <div className="font-bold">{t('Check an answer by ID', 'ID से जवाब देखें')}</div>
              <div className="mt-2 flex gap-2">
                <input className="field font-mono uppercase" placeholder="Q-XXXXX" value={trackId} onChange={(e) => setTrackId(e.target.value)} />
                <Button
                  variant="secondary"
                  onClick={async () => {
                    try {
                      const r = await api.get<{ question: QA }>(`/qa/track/${trackId.trim()}`);
                      setTracked(r.question);
                    } catch (e) {
                      toast.error((e as Error).message);
                    }
                  }}
                >
                  {t('Check', 'देखें')}
                </Button>
              </div>
              {tracked && <div className="mt-3">{card(tracked)}</div>}
            </Card>
          </div>
        </div>
      )}

      {tab === 'mine' && (
        !user ? <Empty title={t('Log in to see your questions', 'अपने सवाल देखने के लिए लॉग इन करें')} text={t('Asked as a guest? Use your private ID on the "Ask" tab.', 'मेहमान के रूप में पूछा? "पूछें" टैब पर अपनी निजी ID इस्तेमाल करें।')} />
        : mine.isLoading ? <Spinner />
        : mine.data?.questions.length === 0 ? <Empty title={t('You haven\'t asked anything yet', 'आपने अभी कुछ नहीं पूछा')} />
        : <div className="space-y-3">{mine.data?.questions.map(card)}</div>
      )}
    </div>
  );
}
