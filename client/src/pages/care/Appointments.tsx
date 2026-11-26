import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Video, MessageSquare, XCircle, Phone, Building2, CalendarPlus, NotebookText } from 'lucide-react';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, Empty, LinkButton, PageHeader, Spinner, toast } from '../../components/ui';
import { fmtDateTime } from '../../lib/constants';

interface Appt {
  id: string;
  code: string;
  startsAt: string;
  mode: 'VIDEO' | 'PHONE' | 'IN_PERSON';
  status: 'REQUESTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  reason: string;
  doctorNote: string | null;
  doctor?: { specialization: string; clinicName: string; user: { id: string; name: string } };
}

export default function Appointments() {
  const t = useT();
  const { lang } = useApp();
  const qc = useQueryClient();
  const nav = useNavigate();
  const q = useQuery({ queryKey: ['appointments'], queryFn: () => api.get<{ appointments: Appt[]; asDoctor: boolean }>('/care/appointments') });
  if (q.isLoading) return <Spinner />;
  const list = q.data?.appointments ?? [];
  const now = Date.now();
  const upcoming = list.filter((a) => a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && new Date(a.startsAt).getTime() > now - 3600000);
  const past = list.filter((a) => !upcoming.includes(a));
  const statusTone = { REQUESTED: 'saffron', CONFIRMED: 'teal', COMPLETED: 'green', CANCELLED: 'red' } as const;
  const statusLabel = { REQUESTED: t('Requested', 'अनुरोधित'), CONFIRMED: t('Confirmed', 'पक्का'), COMPLETED: t('Completed', 'पूरा'), CANCELLED: t('Cancelled', 'रद्द') };
  const ModeIcon = (m: Appt['mode']) => (m === 'VIDEO' ? Video : m === 'PHONE' ? Phone : Building2);

  async function message(userId: string) {
    const r = await api.post<{ conversationId: string }>('/messages/start', { userId });
    nav(`/messages/${r.conversationId}`);
  }

  const row = (a: Appt) => {
    const Icon = ModeIcon(a.mode);
    const joinable = a.mode === 'VIDEO' && a.status === 'CONFIRMED' && new Date(a.startsAt).getTime() - now < 30 * 60000 && new Date(a.startsAt).getTime() > now - 2 * 3600000;
    return (
      <Card key={a.id} className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><Icon className="size-5" /></div>
            <div>
              <div className="font-bold">{a.doctor?.user.name}</div>
              <div className="text-sm text-muted">{a.doctor?.specialization} · {a.doctor?.clinicName}</div>
              <div className="mt-1 text-sm font-semibold">{fmtDateTime(a.startsAt, lang)}</div>
              <div className="mt-1 text-sm text-muted">“{a.reason}”</div>
              <div className="mt-2 flex items-center gap-2"><Badge tone={statusTone[a.status]}>{statusLabel[a.status]}</Badge><span className="text-xs text-muted">{a.code}</span></div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {a.mode === 'VIDEO' && a.status === 'CONFIRMED' && (
              <LinkButton to={`/consult/${a.id}`} size="sm" variant={joinable ? 'primary' : 'secondary'} icon={<Video className="size-4" />}>{joinable ? t('Join now', 'अभी जुड़ें') : t('Video room', 'वीडियो रूम')}</LinkButton>
            )}
            {a.doctor && <Button size="sm" variant="secondary" icon={<MessageSquare className="size-4" />} onClick={() => message(a.doctor!.user.id)}>{t('Message', 'संदेश')}</Button>}
            {(a.status === 'CONFIRMED' || a.status === 'REQUESTED') && new Date(a.startsAt).getTime() > now && (
              <Button
                size="sm"
                variant="ghost"
                icon={<XCircle className="size-4" />}
                onClick={async () => {
                  if (!confirm(t('Cancel this appointment?', 'यह अपॉइंटमेंट रद्द करें?'))) return;
                  await api.patch(`/care/appointments/${a.id}`, { status: 'CANCELLED' });
                  qc.invalidateQueries({ queryKey: ['appointments'] });
                  toast.success(t('Appointment cancelled', 'अपॉइंटमेंट रद्द'));
                }}
              >
                {t('Cancel', 'रद्द करें')}
              </Button>
            )}
          </div>
        </div>
        {a.doctorNote && (
          <div className="mt-4 rounded-xl bg-teal-50 p-3 text-sm">
            <div className="mb-1 flex items-center gap-1.5 font-bold text-teal-800"><NotebookText className="size-4" />{t('Doctor\'s notes', 'डॉक्टर के नोट्स')}</div>
            <p className="whitespace-pre-wrap">{a.doctorNote}</p>
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow={t('Appointments', 'अपॉइंटमेंट')} title={t('Your consults', 'आपके परामर्श')} action={<LinkButton to="/doctors" icon={<CalendarPlus className="size-4" />}>{t('Book new', 'नया बुक करें')}</LinkButton>} />
      {list.length === 0 ? (
        <Empty icon={<CalendarPlus className="size-6" />} title={t('No appointments yet', 'अभी कोई अपॉइंटमेंट नहीं')} text={t('Find a doctor who speaks your language and book a free or low-cost consult.', 'अपनी भाषा बोलने वाला डॉक्टर खोजें और मुफ़्त या कम शुल्क वाला परामर्श बुक करें।')} action={<LinkButton to="/doctors">{t('Find a doctor', 'डॉक्टर खोजें')}</LinkButton>} />
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && <section className="space-y-3"><h2 className="text-xl font-bold">{t('Upcoming', 'आगामी')}</h2>{upcoming.map(row)}</section>}
          {past.length > 0 && <section className="space-y-3"><h2 className="text-xl font-bold">{t('Past', 'पिछले')}</h2>{past.map(row)}</section>}
        </div>
      )}
      <p className="mt-6 text-center text-sm text-muted"><Link to="/reports" className="font-bold text-teal-700">{t('Manage which doctors can see your health report →', 'कौन से डॉक्टर आपकी रिपोर्ट देख सकते हैं, प्रबंधित करें →')}</Link></p>
    </div>
  );
}
