import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Video, ShieldCheck, ExternalLink } from 'lucide-react';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Button, Card, ErrorNote, Spinner } from '../../components/ui';
import { fmtDateTime } from '../../lib/constants';
import { ChatPane } from '../Messages';

interface Appt { id: string; code: string; startsAt: string; mode: string; status: string; reason: string; roomName: string; patient: { id: string; name: string }; doctor: { userId: string; user: { id: string; name: string } } }

/** Video consult room — embeds a Jitsi Meet room unique to the appointment (no account needed). */
export default function Consult() {
  const t = useT();
  const { lang, user } = useApp();
  const { id } = useParams();
  const [joined, setJoined] = useState(false);
  const q = useQuery({ queryKey: ['appointment', id], queryFn: () => api.get<{ appointment: Appt }>(`/care/appointments/${id}`) });
  const conv = useQuery({
    queryKey: ['consult-conv', id],
    queryFn: async () => {
      const a = q.data!.appointment;
      const other = user?.id === a.patient.id ? a.doctor.user.id : a.patient.id;
      return api.post<{ conversationId: string }>('/messages/start', { userId: other });
    },
    enabled: !!q.data,
  });
  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const a = q.data!.appointment;
  const isDoctor = user?.id === a.doctor.user.id;
  const displayName = encodeURIComponent(user?.name ?? 'Vijayaa user');
  const src = `https://meet.jit.si/${a.roomName}#userInfo.displayName="${displayName}"&config.prejoinPageEnabled=false&config.disableDeepLinking=true&interfaceConfig.SHOW_JITSI_WATERMARK=false`;

  return (
    <div>
      <Link to={isDoctor ? '/doctor' : '/appointments'} className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700"><ArrowLeft className="size-4" /> {t('Back', 'वापस')}</Link>
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{isDoctor ? a.patient.name : a.doctor.user.name}</h1>
          <p className="text-muted">{fmtDateTime(a.startsAt, lang)} · {a.code} · “{a.reason}”</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700"><ShieldCheck className="size-4" />{t('Private room for this appointment only', 'केवल इस अपॉइंटमेंट का निजी रूम')}</span>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card className="overflow-hidden">
          {joined ? (
            <iframe title="Video consult" src={src} allow="camera; microphone; fullscreen; display-capture; autoplay" className="h-[68vh] w-full border-0 bg-ink" />
          ) : (
            <div className="flex h-[68vh] flex-col items-center justify-center bg-gradient-to-br from-teal-700 to-teal-900 p-6 text-center text-white">
              <Video className="size-12 text-saffron-300" />
              <h2 className="mt-3 text-2xl font-bold text-white">{t('Ready to join?', 'जुड़ने के लिए तैयार?')}</h2>
              <p className="mt-1 max-w-sm text-teal-100">{t('Find a quiet, private spot. Your browser will ask for camera and microphone access.', 'एक शांत, निजी जगह चुनें। ब्राउज़र कैमरा और माइक्रोफ़ोन की अनुमति माँगेगा।')}</p>
              <Button className="mt-5" size="lg" variant="saffron" onClick={() => setJoined(true)} icon={<Video className="size-5" />}>{t('Join video consult', 'वीडियो परामर्श से जुड़ें')}</Button>
              <a href={`https://meet.jit.si/${a.roomName}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-teal-100 underline">
                {t('Open in a new tab / Jitsi app', 'नए टैब / Jitsi ऐप में खोलें')} <ExternalLink className="size-3.5" />
              </a>
              <p className="mt-4 text-xs text-teal-200">{t('Low bandwidth? Turn your camera off and use audio only.', 'कम नेटवर्क? कैमरा बंद करें और सिर्फ़ ऑडियो रखें।')}</p>
            </div>
          )}
        </Card>
        <Card className="flex h-[68vh] flex-col overflow-hidden">
          <div className="border-b border-line px-4 py-3 font-bold">{t('Chat', 'चैट')}</div>
          {conv.data ? <ChatPane conversationId={conv.data.conversationId} /> : <Spinner />}
        </Card>
      </div>
    </div>
  );
}
