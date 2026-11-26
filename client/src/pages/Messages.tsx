import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Send, ArrowLeft, MessagesSquare, Stethoscope } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../lib/api';
import { connectSocket } from '../lib/socket';
import { useApp, useT } from '../store/app';
import { Avatar, Badge, Button, Card, Empty, PageHeader, Spinner, toast } from '../components/ui';
import { fmtDateTime, timeAgo } from '../lib/constants';

interface Conv { id: string; kind: string; other: { id: string; name: string; role: string; color: string } | null; last: { body: string; createdAt: string } | null; unread: number; updatedAt: string }
interface Msg { id: string; conversationId: string; senderId: string; body: string; createdAt: string }

export function ChatPane({ conversationId }: { conversationId: string }) {
  const t = useT();
  const { user, lang } = useApp();
  const qc = useQueryClient();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const q = useQuery({ queryKey: ['messages', conversationId], queryFn: () => api.get<{ messages: Msg[] }>(`/messages/${conversationId}`) });

  useEffect(() => {
    if (q.data) setMsgs(q.data.messages);
  }, [q.data]);
  useEffect(() => {
    const s = connectSocket();
    const onMsg = (m: Msg) => {
      if (m.conversationId !== conversationId) return;
      setMsgs((xs) => (xs.some((x) => x.id === m.id) ? xs : [...xs, m]));
      qc.invalidateQueries({ queryKey: ['conversations'] });
    };
    let to: number;
    const onTyping = (p: { conversationId: string }) => {
      if (p.conversationId !== conversationId) return;
      setTyping(true);
      clearTimeout(to);
      to = window.setTimeout(() => setTyping(false), 2500);
    };
    s.on('message', onMsg);
    s.on('typing', onTyping);
    return () => {
      s.off('message', onMsg);
      s.off('typing', onTyping);
    };
  }, [conversationId, qc]);
  useEffect(() => endRef.current?.scrollIntoView({ block: 'end' }), [msgs, typing]);

  async function send() {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    try {
      const r = await api.post<{ message: Msg }>(`/messages/${conversationId}`, { body });
      setMsgs((xs) => (xs.some((x) => x.id === r.message.id) ? xs : [...xs, r.message]));
      setText('');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (q.isLoading) return <Spinner />;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {msgs.length === 0 && <p className="py-8 text-center text-sm text-muted">{t('Say hello 👋', 'नमस्ते कहें 👋')}</p>}
        {msgs.map((m) => (
          <div key={m.id} className={clsx('flex', m.senderId === user?.id ? 'justify-end' : 'justify-start')}>
            <div className={clsx('max-w-[80%] rounded-2xl px-3.5 py-2 text-sm', m.senderId === user?.id ? 'rounded-br-md bg-teal-700 text-white' : 'rounded-bl-md bg-sand')}>
              <p className="whitespace-pre-wrap">{m.body}</p>
              <div className={clsx('mt-0.5 text-[10px]', m.senderId === user?.id ? 'text-teal-100' : 'text-muted')}>{fmtDateTime(m.createdAt, lang)}</div>
            </div>
          </div>
        ))}
        {typing && <div className="text-xs italic text-muted">{t('typing…', 'लिख रहे हैं…')}</div>}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex gap-2 border-t border-line p-3"
      >
        <input
          className="field flex-1 rounded-full"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            connectSocket().emit('typing', { conversationId });
          }}
          placeholder={t('Write a message…', 'संदेश लिखें…')}
          maxLength={3000}
        />
        <Button type="submit" className="size-11 !px-0" loading={sending} disabled={!text.trim()} aria-label={t('Send', 'भेजें')}>
          {!sending && <Send className="size-4" />}
        </Button>
      </form>
    </div>
  );
}

export default function Messages() {
  const t = useT();
  const { lang } = useApp();
  const { id } = useParams();
  const nav = useNavigate();
  const q = useQuery({ queryKey: ['conversations'], queryFn: () => api.get<{ conversations: Conv[] }>('/messages'), refetchInterval: 30000 });
  const convs = q.data?.conversations ?? [];
  const active = convs.find((c) => c.id === id);

  return (
    <div>
      <PageHeader eyebrow={t('Messages', 'संदेश')} title={t('Your conversations', 'आपकी बातचीत')} subtitle={t('Private chats with your doctors, and with community members who have opted in.', 'आपके डॉक्टरों के साथ, और उन समुदाय सदस्यों के साथ निजी बातचीत जिन्होंने सहमति दी है।')} />
      {q.isLoading ? (
        <Spinner />
      ) : convs.length === 0 ? (
        <Empty icon={<MessagesSquare className="size-6" />} title={t('No conversations yet', 'अभी कोई बातचीत नहीं')} text={t('When you book a doctor, a chat opens automatically. You can also enable peer messages in Settings.', 'डॉक्टर बुक करने पर चैट अपने आप खुलती है। आप सेटिंग्स में साथियों से संदेश भी चालू कर सकती हैं।')} action={<Link to="/doctors" className="font-bold text-teal-700">{t('Find a doctor →', 'डॉक्टर खोजें →')}</Link>} />
      ) : (
        <Card className="grid h-[70vh] overflow-hidden md:grid-cols-[320px_1fr]">
          <div className={clsx('overflow-y-auto border-r border-line', id && 'hidden md:block')}>
            {convs.map((c) => (
              <button key={c.id} onClick={() => nav(`/messages/${c.id}`)} className={clsx('flex w-full items-center gap-3 border-b border-line/60 px-4 py-3 text-left hover:bg-cream', c.id === id && 'bg-teal-50')}>
                <Avatar name={c.other?.name ?? '?'} color={c.other?.color} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold">{c.other?.name}</span>
                    {c.last && <span className="shrink-0 text-[11px] text-muted">{timeAgo(c.last.createdAt, lang)}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm text-muted">{c.last?.body ?? t('No messages yet', 'अभी कोई संदेश नहीं')}</span>
                    {c.unread > 0 && <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">{c.unread}</span>}
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className={clsx('flex min-h-0 flex-col', !id && 'hidden md:flex')}>
            {active ? (
              <>
                <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                  <button onClick={() => nav('/messages')} className="md:hidden" aria-label="Back"><ArrowLeft className="size-5" /></button>
                  <Avatar name={active.other?.name ?? '?'} color={active.other?.color} size={36} />
                  <div className="font-bold">{active.other?.name}</div>
                  {active.other?.role === 'DOCTOR' && <Badge tone="teal"><Stethoscope className="size-3" />{t('Doctor', 'डॉक्टर')}</Badge>}
                </div>
                <ChatPane conversationId={active.id} />
              </>
            ) : (
              <div className="grid flex-1 place-items-center text-muted">{t('Select a conversation', 'बातचीत चुनें')}</div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
