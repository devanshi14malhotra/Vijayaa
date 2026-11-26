import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Flag, Trash2, Send } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, ErrorNote, Modal, Spinner, toast } from '../../components/ui';
import { AuthorLine, TAG_HI, type PostAuthor } from './Community';

interface PostDetail {
  id: string;
  title: string;
  body: string;
  tags: string[];
  status: string;
  createdAt: string;
  author: PostAuthor;
  reactionCounts: Record<string, number>;
  myReactions: string[];
  comments: { id: string; body: string; createdAt: string; author: PostAuthor }[];
}

export default function PostPage() {
  const t = useT();
  const { lang, user } = useApp();
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['post', id], queryFn: () => api.get<{ post: PostDetail }>(`/community/posts/${id}`) });
  const [reply, setReply] = useState('');
  const [anon, setAnon] = useState(true);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(false);
  const [reason, setReason] = useState('');

  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const p = q.data!.post;
  const REACTIONS = [
    { kind: 'HUG', emoji: '🤗', label: t('Sending a hug', 'झप्पी') },
    { kind: 'SAME', emoji: '🙋‍♀️', label: t('Me too', 'मैं भी') },
    { kind: 'HELPFUL', emoji: '💡', label: t('Helpful', 'मददगार') },
  ];

  async function react(kind: string) {
    if (!user) return nav(`/login?next=/community/${id}`);
    await api.post(`/community/posts/${id}/react`, { kind });
    qc.invalidateQueries({ queryKey: ['post', id] });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/community" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700"><ArrowLeft className="size-4" /> {t('Community', 'समुदाय')}</Link>
      <Card className="p-6">
        <AuthorLine a={p.author} at={p.createdAt} />
        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{p.title}</h1>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {p.status !== 'APPROVED' && <Badge tone="saffron">{t('Under review — only you can see this', 'समीक्षा में — केवल आप देख सकती हैं')}</Badge>}
          {p.tags.map((tg) => <Badge key={tg} tone="rose">{lang === 'hi' ? TAG_HI[tg] ?? tg : tg}</Badge>)}
        </div>
        <p className="mt-4 whitespace-pre-wrap leading-relaxed">{p.body}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {REACTIONS.map((r) => (
            <button key={r.kind} onClick={() => react(r.kind)} className={clsx('chip', p.myReactions.includes(r.kind) && '!border-rose-300 !bg-rose-50')}>
              {r.emoji} {r.label} <span className="text-muted">{p.reactionCounts[r.kind] ?? 0}</span>
            </button>
          ))}
          <span className="flex-1" />
          {user && !p.author.isMe && <button onClick={() => setReport(true)} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-red-600"><Flag className="size-4" />{t('Report', 'रिपोर्ट')}</button>}
          {p.author.isMe && (
            <button
              onClick={async () => {
                if (!confirm(t('Delete your post?', 'अपनी पोस्ट हटाएँ?'))) return;
                await api.del(`/community/posts/${id}`);
                qc.invalidateQueries({ queryKey: ['posts'] });
                nav('/community');
              }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-red-600"
            >
              <Trash2 className="size-4" />{t('Delete', 'हटाएँ')}
            </button>
          )}
        </div>
      </Card>

      <h2 className="mb-3 mt-8 text-xl font-bold">{p.comments.length} {t('replies', 'जवाब')}</h2>
      <div className="space-y-3">
        {p.comments.map((c) => (
          <Card key={c.id} className={clsx('p-4', c.author.badge === 'Verified Doctor' && 'border-teal-200 bg-teal-50/40')}>
            <AuthorLine a={c.author} at={c.createdAt} />
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{c.body}</p>
          </Card>
        ))}
      </div>

      {user ? (
        <Card className="mt-4 p-4">
          <textarea className="field min-h-24" value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t('Write a kind, supportive reply…', 'एक दयालु, सहायक जवाब लिखें…')} maxLength={2000} />
          <div className="mt-2 flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="size-4 accent-teal-700" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
              {t('Reply anonymously', 'गुमनाम जवाब दें')}
            </label>
            <Button
              size="sm"
              loading={busy}
              disabled={reply.trim().length < 2}
              icon={<Send className="size-4" />}
              onClick={async () => {
                setBusy(true);
                try {
                  const r = await api.post<{ moderated: boolean }>(`/community/posts/${id}/comments`, { body: reply, anonymous: anon });
                  setReply('');
                  qc.invalidateQueries({ queryKey: ['post', id] });
                  if (r.moderated) toast.info(t('Your reply will appear after review.', 'आपका जवाब समीक्षा के बाद दिखेगा।'));
                } catch (e) {
                  toast.error((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              {t('Reply', 'जवाब दें')}
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="mt-4 p-4 text-center text-sm">
          <Link to={`/login?next=/community/${id}`} className="font-bold text-teal-700">{t('Log in to reply', 'जवाब देने के लिए लॉग इन करें')}</Link>
        </Card>
      )}

      <Modal open={report} onClose={() => setReport(false)} title={t('Report this post', 'इस पोस्ट की रिपोर्ट करें')}>
        <div className="space-y-3">
          {[t('Harassment or hate', 'उत्पीड़न या नफ़रत'), t('Spam or advertising', 'स्पैम या विज्ञापन'), t('Harmful medical advice', 'नुकसानदायक चिकित्सा सलाह'), t('Shares personal information', 'निजी जानकारी साझा करता है')].map((r) => (
            <button key={r} onClick={() => setReason(r)} className={clsx('w-full rounded-xl border px-4 py-2.5 text-left text-sm font-semibold', reason === r ? 'border-red-400 bg-red-50' : 'border-line')}>{r}</button>
          ))}
          <Button
            className="w-full"
            variant="danger"
            disabled={!reason}
            onClick={async () => {
              await api.post(`/community/posts/${id}/report`, { reason });
              toast.success(t('Thank you — our moderators will review this.', 'धन्यवाद — हमारे मॉडरेटर इसे देखेंगे।'));
              setReport(false);
            }}
          >
            {t('Submit report', 'रिपोर्ट भेजें')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
