import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Video, FileText, HelpCircle, Clock, CheckCircle2, AlertTriangle, Trash2, NotebookPen, Users, BookOpenCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, Empty, Field, LinkButton, Modal, PageHeader, Segmented, Spinner, Stat, toast } from '../../components/ui';
import { addDaysISO, fmtDate, fmtDateTime, stageLabel, todayISO } from '../../lib/constants';

interface Appt { id: string; code: string; startsAt: string; mode: string; status: string; reason: string; doctorNote: string | null; patient: { id: string; name: string; phone: string | null; profile: { age: number | null; lifeStage: string; areaType: string; district: string | null; state: string | null } | null } }
interface Share { id: string; fromDate: string; toDate: string; note: string | null; createdAt: string; user: { id: string; name: string; profile: { age: number | null; lifeStage: string } | null } }
interface Q { dbId: string; id: string; body: string; category: string; language: string; createdAt: string }
interface Slot { id: string; startsAt: string; booked: boolean }
interface CmsArticle { id: string; slug: string; titleEn: string; status: string; reviewedBy: string | null; module: { titleEn: string } }

export default function DoctorPortal() {
  const t = useT();
  const { lang, user } = useApp();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'appts' | 'slots' | 'reports' | 'qa' | 'review'>('appts');
  const appts = useQuery({ queryKey: ['appointments'], queryFn: () => api.get<{ appointments: Appt[] }>('/care/appointments') });
  const shares = useQuery({ queryKey: ['received'], queryFn: () => api.get<{ shares: Share[] }>('/reports/received') });
  const queue = useQuery({ queryKey: ['qa-queue'], queryFn: () => api.get<{ questions: Q[] }>('/qa/queue') });
  const slots = useQuery({ queryKey: ['my-slots'], queryFn: () => api.get<{ slots: Slot[] }>('/care/doctor/slots'), enabled: tab === 'slots' });
  const cms = useQuery({ queryKey: ['cms'], queryFn: () => api.get<{ articles: CmsArticle[] }>('/content/admin/articles'), enabled: tab === 'review' });
  const [noteFor, setNoteFor] = useState<Appt | null>(null);
  const [note, setNote] = useState('');
  const [answerFor, setAnswerFor] = useState<Q | null>(null);
  const [answer, setAnswer] = useState('');
  const [slotForm, setSlotForm] = useState({ from: addDaysISO(todayISO(), 1), days: 5, start: '10:00', end: '13:00', minutes: 20 });

  const list = appts.data?.appointments ?? [];
  const upcoming = list.filter((a) => a.status === 'CONFIRMED' && new Date(a.startsAt).getTime() > Date.now() - 3600000);
  const today = upcoming.filter((a) => new Date(a.startsAt).toDateString() === new Date().toDateString());

  return (
    <div>
      <PageHeader eyebrow={t('Doctor portal', 'डॉक्टर पोर्टल')} title={t(`Welcome, ${user?.name}`, `स्वागत है, ${user?.name}`)} subtitle={user?.doctorProfile?.specialization} action={<LinkButton to={`/doctors/${user?.doctorProfile?.id}`} variant="secondary" size="sm">{t('View public profile', 'सार्वजनिक प्रोफ़ाइल देखें')}</LinkButton>} />
      {!user?.verified && (
        <Card className="mb-5 flex items-start gap-3 border-saffron-300 bg-saffron-50 p-4">
          <AlertTriangle className="mt-0.5 size-5 text-saffron-600" />
          <div className="text-sm"><b>{t('Verification pending.', 'सत्यापन लंबित।')}</b> {t('Our team is reviewing your credentials. You\'ll appear in the directory and can answer questions once verified.', 'हमारी टीम आपके प्रमाणपत्रों की जाँच कर रही है। सत्यापन के बाद आप सूची में दिखेंगे और सवालों के जवाब दे सकेंगे।')}</div>
        </Card>
      )}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t('Today', 'आज')} value={today.length} hint={t('consults', 'परामर्श')} icon={<CalendarClock className="size-5" />} />
        <Stat label={t('Upcoming', 'आगामी')} value={upcoming.length} icon={<Users className="size-5" />} tone="violet" />
        <Stat label={t('Shared reports', 'साझा रिपोर्ट')} value={shares.data?.shares.length ?? 0} icon={<FileText className="size-5" />} tone="saffron" />
        <Stat label={t('Questions waiting', 'प्रतीक्षारत सवाल')} value={queue.data?.questions.length ?? 0} icon={<HelpCircle className="size-5" />} tone="rose" />
      </div>
      <Segmented
        className="mb-5"
        value={tab}
        onChange={setTab}
        options={[
          { id: 'appts', label: t('Appointments', 'अपॉइंटमेंट') },
          { id: 'slots', label: t('Availability', 'उपलब्धता') },
          { id: 'reports', label: t('Shared reports', 'साझा रिपोर्ट') },
          { id: 'qa', label: t('Answer questions', 'सवालों के जवाब') },
          { id: 'review', label: t('Content review', 'सामग्री समीक्षा') },
        ]}
      />

      {tab === 'appts' && (appts.isLoading ? <Spinner /> : list.length === 0 ? <Empty icon={<CalendarClock className="size-6" />} title={t('No appointments yet', 'अभी कोई अपॉइंटमेंट नहीं')} text={t('Add availability so patients can book you.', 'उपलब्धता जोड़ें ताकि मरीज़ आपको बुक कर सकें।')} /> : (
        <div className="space-y-3">
          {[...list].sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt)).map((a) => {
            const past = new Date(a.startsAt).getTime() < Date.now() - 3600000;
            return (
              <Card key={a.id} className="p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 font-bold">{a.patient.name} <Badge tone={a.status === 'CONFIRMED' ? 'teal' : a.status === 'COMPLETED' ? 'green' : 'red'}>{a.status}</Badge>{a.patient.profile?.areaType === 'RURAL' && <Badge tone="saffron">{t('Rural', 'ग्रामीण')}</Badge>}</div>
                    <div className="text-sm text-muted">{a.patient.profile?.age ? `${a.patient.profile.age} ${t('yrs', 'वर्ष')} · ` : ''}{stageLabel(a.patient.profile?.lifeStage, lang)}{a.patient.profile?.district ? ` · ${a.patient.profile.district}` : ''}</div>
                    <div className="mt-1 text-sm font-semibold"><Clock className="mr-1 inline size-3.5" />{fmtDateTime(a.startsAt, lang)} · {a.mode}</div>
                    <p className="mt-1 text-sm">“{a.reason}”</p>
                    {a.mode === 'PHONE' && a.patient.phone && <a href={`tel:${a.patient.phone}`} className="text-sm font-bold text-teal-700">📞 {a.patient.phone}</a>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {a.mode === 'VIDEO' && a.status === 'CONFIRMED' && <LinkButton to={`/consult/${a.id}`} size="sm" icon={<Video className="size-4" />}>{t('Start video', 'वीडियो शुरू करें')}</LinkButton>}
                    {a.status === 'CONFIRMED' && <Button size="sm" variant="secondary" icon={<NotebookPen className="size-4" />} onClick={() => { setNoteFor(a); setNote(a.doctorNote ?? ''); }}>{t('Notes', 'नोट्स')}</Button>}
                    {a.status === 'CONFIRMED' && past && (
                      <Button size="sm" variant="saffron" icon={<CheckCircle2 className="size-4" />} onClick={async () => { await api.patch(`/care/appointments/${a.id}`, { status: 'COMPLETED' }); qc.invalidateQueries({ queryKey: ['appointments'] }); }}>{t('Mark completed', 'पूरा करें')}</Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ))}

      {tab === 'slots' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Card className="space-y-3 p-5">
            <div className="font-display text-lg font-bold">{t('Add availability', 'उपलब्धता जोड़ें')}</div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('Starting', 'शुरुआत')}><input className="field" type="date" min={todayISO()} value={slotForm.from} onChange={(e) => setSlotForm({ ...slotForm, from: e.target.value })} /></Field>
              <Field label={t('For how many days', 'कितने दिन')}><input className="field" type="number" min={1} max={31} value={slotForm.days} onChange={(e) => setSlotForm({ ...slotForm, days: Number(e.target.value) })} /></Field>
              <Field label={t('From (IST)', 'से (IST)')}><input className="field" type="time" value={slotForm.start} onChange={(e) => setSlotForm({ ...slotForm, start: e.target.value })} /></Field>
              <Field label={t('To (IST)', 'तक (IST)')}><input className="field" type="time" value={slotForm.end} onChange={(e) => setSlotForm({ ...slotForm, end: e.target.value })} /></Field>
              <Field label={t('Slot length (min)', 'स्लॉट (मिनट)')}><input className="field" type="number" min={10} max={120} step={5} value={slotForm.minutes} onChange={(e) => setSlotForm({ ...slotForm, minutes: Number(e.target.value) })} /></Field>
            </div>
            <Button
              className="w-full"
              onClick={async () => {
                const dates = Array.from({ length: slotForm.days }, (_, i) => addDaysISO(slotForm.from, i));
                const r = await api.post<{ created: number }>('/care/doctor/slots', { dates, start: slotForm.start, end: slotForm.end, minutes: slotForm.minutes });
                toast.success(t(`${r.created} slots added`, `${r.created} स्लॉट जोड़े`));
                qc.invalidateQueries({ queryKey: ['my-slots'] });
              }}
            >
              {t('Create slots', 'स्लॉट बनाएँ')}
            </Button>
          </Card>
          <Card className="p-5">
            <div className="mb-3 font-display text-lg font-bold">{t('Upcoming slots', 'आगामी स्लॉट')}</div>
            {slots.isLoading ? <Spinner /> : (
              <div className="max-h-96 space-y-1.5 overflow-y-auto">
                {slots.data?.slots.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-xl bg-cream px-3 py-2 text-sm">
                    <span className="font-semibold">{fmtDateTime(s.startsAt, lang)}</span>
                    {s.booked ? <Badge tone="teal">{t('Booked', 'बुक')}</Badge> : (
                      <button onClick={async () => { await api.del(`/care/doctor/slots/${s.id}`); qc.invalidateQueries({ queryKey: ['my-slots'] }); }} className="text-muted hover:text-red-600" aria-label="Delete"><Trash2 className="size-4" /></button>
                    )}
                  </div>
                ))}
                {slots.data?.slots.length === 0 && <p className="text-sm text-muted">{t('No upcoming slots.', 'कोई आगामी स्लॉट नहीं।')}</p>}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'reports' && (
        (shares.data?.shares.length ?? 0) === 0 ? <Empty icon={<FileText className="size-6" />} title={t('No reports shared yet', 'अभी कोई रिपोर्ट साझा नहीं')} /> : (
          <div className="grid gap-3 md:grid-cols-2">
            {shares.data!.shares.map((s) => (
              <Link key={s.id} to={`/doctor/reports/${s.id}`} className="card p-5 hover:shadow-lift">
                <div className="font-bold">{s.user.name}</div>
                <div className="text-sm text-muted">{s.user.profile?.age ? `${s.user.profile.age} ${t('yrs', 'वर्ष')} · ` : ''}{stageLabel(s.user.profile?.lifeStage, lang)}</div>
                <div className="mt-2 text-sm">{fmtDate(s.fromDate, lang)} – {fmtDate(s.toDate, lang)}</div>
                {s.note && <p className="mt-1 text-sm italic text-muted">“{s.note}”</p>}
              </Link>
            ))}
          </div>
        )
      )}

      {tab === 'qa' && (
        (queue.data?.questions.length ?? 0) === 0 ? <Empty icon={<HelpCircle className="size-6" />} title={t('All caught up!', 'सब हो गया!')} text={t('No questions waiting for an answer.', 'कोई सवाल जवाब का इंतज़ार नहीं कर रहा।')} /> : (
          <div className="space-y-3">
            {queue.data!.questions.map((q) => (
              <Card key={q.dbId} className="p-5">
                <div className="flex items-center gap-2 text-xs text-muted">{q.id} · {fmtDate(q.createdAt, lang)} <Badge tone="violet">{q.category}</Badge>{q.language === 'hi' && <Badge>हिंदी</Badge>}</div>
                <p className="mt-2 font-semibold">{q.body}</p>
                <Button className="mt-3" size="sm" onClick={() => { setAnswerFor(q); setAnswer(''); }} disabled={!user?.verified}>{t('Write answer', 'जवाब लिखें')}</Button>
              </Card>
            ))}
          </div>
        )
      )}

      {tab === 'review' && (
        <Card className="p-5">
          <div className="mb-1 flex items-center gap-2 font-display text-lg font-bold"><BookOpenCheck className="size-5 text-teal-700" />{t('Expert review queue', 'विशेषज्ञ समीक्षा सूची')}</div>
          <p className="mb-3 text-sm text-muted">{t('Articles marked "Review" need a medical sign-off before they\'re published.', '"Review" वाले लेखों को प्रकाशन से पहले चिकित्सीय मंज़ूरी चाहिए।')}</p>
          {cms.isLoading ? <Spinner /> : (
            <div className="divide-y divide-line">
              {cms.data?.articles.map((a) => (
                <div key={a.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Link to={`/learn/article/${a.slug}`} className="font-semibold hover:text-teal-700">{a.titleEn}</Link>
                    <div className="text-xs text-muted">{a.module.titleEn}{a.reviewedBy ? ` · ${t('reviewed by', 'जाँचकर्ता')} ${a.reviewedBy}` : ''}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={a.status === 'PUBLISHED' ? 'green' : a.status === 'REVIEW' ? 'saffron' : 'neutral'}>{a.status}</Badge>
                    {a.status === 'REVIEW' && <Button size="sm" onClick={async () => { await api.patch(`/content/admin/articles/${a.id}`, { status: 'PUBLISHED' }); qc.invalidateQueries({ queryKey: ['cms'] }); toast.success(t('Approved & published', 'स्वीकृत और प्रकाशित')); }}>{t('Approve', 'स्वीकृत करें')}</Button>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Modal open={!!noteFor} onClose={() => setNoteFor(null)} title={t('Consultation notes', 'परामर्श नोट्स')}>
        <p className="mb-2 text-sm text-muted">{t('The patient will see these notes in their Appointments page.', 'मरीज़ ये नोट्स अपने अपॉइंटमेंट पेज पर देखेंगी।')}</p>
        <textarea className="field min-h-40" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('Advice, tests to get done, follow-up date…', 'सलाह, ज़रूरी जाँचें, अगली मुलाक़ात…')} />
        <Button className="mt-3 w-full" onClick={async () => { await api.patch(`/care/appointments/${noteFor!.id}`, { doctorNote: note }); qc.invalidateQueries({ queryKey: ['appointments'] }); toast.success(t('Notes saved', 'नोट्स सहेजे')); setNoteFor(null); }}>{t('Save notes', 'नोट्स सहेजें')}</Button>
      </Modal>
      <Modal open={!!answerFor} onClose={() => setAnswerFor(null)} title={t('Answer anonymously-asked question', 'गुमनाम सवाल का जवाब')} wide>
        <p className="mb-3 rounded-xl bg-cream p-3 font-semibold">{answerFor?.body}</p>
        <textarea className="field min-h-44" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={t('Clear, kind, evidence-based. Mention when to see a doctor.', 'साफ़, दयालु, प्रमाण-आधारित। बताएँ कि डॉक्टर से कब मिलें।')} />
        <p className="mt-1 text-xs text-muted">{t('Your name and specialisation will be shown with the answer.', 'जवाब के साथ आपका नाम और विशेषज्ञता दिखेगी।')}</p>
        <Button className="mt-3 w-full" disabled={answer.trim().length < 20} onClick={async () => {
          try {
            await api.post(`/qa/${answerFor!.dbId}/answers`, { body: answer });
            qc.invalidateQueries({ queryKey: ['qa-queue'] });
            toast.success(t('Answer published. Thank you!', 'जवाब प्रकाशित। धन्यवाद!'));
            setAnswerFor(null);
          } catch (e) { toast.error((e as Error).message); }
        }}>{t('Publish answer', 'जवाब प्रकाशित करें')}</Button>
      </Modal>
    </div>
  );
}
