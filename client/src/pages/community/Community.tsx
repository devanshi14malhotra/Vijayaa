import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, PenSquare, MessageCircle, Heart, ShieldCheck, EyeOff, HelpCircle } from 'lucide-react';
import clsx from 'clsx';
import { api, qs } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Avatar, Badge, Button, Card, Empty, ErrorNote, Field, LinkButton, Modal, PageHeader, Spinner, toast } from '../../components/ui';
import { timeAgo } from '../../lib/constants';

export interface PostAuthor { name: string; color: string; badge: string | null; isMe: boolean; anonymous: boolean }
interface Post { id: string; title: string; body: string; tags: string[]; status: string; createdAt: string; author: PostAuthor; comments: number; reactions: number; myReactions: string[] }

export const TAG_HI: Record<string, string> = {
  Periods: 'पीरियड', PCOS: 'PCOS', Endometriosis: 'एंडोमेट्रियोसिस', Menopause: 'मेनोपॉज़', Fertility: 'प्रजनन', Pregnancy: 'गर्भावस्था', 'Mental Health': 'मानसिक स्वास्थ्य',
  Nutrition: 'पोषण', 'First Period': 'पहला पीरियड', Supporters: 'साथी', 'Rural Life': 'ग्रामीण जीवन', Workplace: 'कार्यस्थल', Myths: 'मिथक', Wins: 'जीत',
};

export function AuthorLine({ a, at }: { a: PostAuthor; at: string }) {
  const t = useT();
  const lang = useApp((s) => s.lang);
  return (
    <div className="flex items-center gap-2">
      <Avatar name={a.name} color={a.color} size={30} />
      <div className="text-sm">
        <span className="font-bold">{a.name}</span>
        {a.isMe && <span className="ml-1 text-xs text-muted">({t('you', 'आप')})</span>}
        {a.badge && <Badge tone="teal" className="ml-1.5"><ShieldCheck className="size-3" />{a.badge}</Badge>}
        <span className="ml-1.5 text-xs text-muted">· {timeAgo(at, lang)}</span>
      </div>
    </div>
  );
}

export default function Community() {
  const t = useT();
  const { lang, user } = useApp();
  const nav = useNavigate();
  const [tag, setTag] = useState('All');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [mine, setMine] = useState(false);
  const [open, setOpen] = useState(false);
  const posts = useQuery({ queryKey: ['posts', tag, q, page, mine], queryFn: () => api.get<{ posts: Post[]; pages: number; tags: string[] }>(`/community/posts${qs({ tag, q, page, mine: mine || undefined })}`) });
  const tags = posts.data?.tags ?? Object.keys(TAG_HI);

  return (
    <div>
      <PageHeader
        eyebrow={t('Community', 'समुदाय')}
        title={t('A safe space to share', 'साझा करने की सुरक्षित जगह')}
        subtitle={t('Real stories, real support. Post anonymously — your community name is shown, never your real name, unless you choose.', 'असली कहानियाँ, असली साथ। गुमनाम रूप से पोस्ट करें — आपका समुदाय नाम दिखता है, असली नाम नहीं, जब तक आप न चाहें।')}
        action={
          <>
            <LinkButton to="/ask" variant="secondary" icon={<HelpCircle className="size-4" />}>{t('Ask an expert', 'विशेषज्ञ से पूछें')}</LinkButton>
            <Button onClick={() => (user ? setOpen(true) : nav('/login?next=/community'))} icon={<PenSquare className="size-4" />}>{t('New post', 'नई पोस्ट')}</Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <label className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input className="field pl-10" placeholder={t('Search discussions', 'चर्चा खोजें')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
            </label>
            {user && <button onClick={() => setMine((m) => !m)} className={clsx('chip justify-center', mine && 'chip-on')}>{t('My posts', 'मेरी पोस्ट')}</button>}
          </div>
          <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {['All', ...tags].map((tg) => (
              <button key={tg} onClick={() => { setTag(tg); setPage(1); }} className={clsx('chip shrink-0', tag === tg && 'chip-on')}>{tg === 'All' ? t('All', 'सभी') : lang === 'hi' ? TAG_HI[tg] ?? tg : tg}</button>
            ))}
          </div>
          {posts.isLoading ? (
            <Spinner />
          ) : posts.data?.posts.length === 0 ? (
            <Empty icon={<MessageCircle className="size-6" />} title={t('No posts here yet', 'यहाँ अभी कोई पोस्ट नहीं')} text={t('Be the first to start a conversation.', 'बातचीत शुरू करने वाली पहली बनें।')} />
          ) : (
            <div className="space-y-3">
              {posts.data?.posts.map((p) => (
                <Link key={p.id} to={`/community/${p.id}`} className="card block p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <AuthorLine a={p.author} at={p.createdAt} />
                  <div className="mt-2 font-display text-lg font-bold leading-snug">{p.title}</div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink/80">{p.body}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {p.status !== 'APPROVED' && <Badge tone="saffron">{t('Under review', 'समीक्षा में')}</Badge>}
                    {p.tags.map((tg) => <Badge key={tg} tone="rose">{lang === 'hi' ? TAG_HI[tg] ?? tg : tg}</Badge>)}
                    <span className="flex-1" />
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted"><Heart className={clsx('size-4', p.myReactions.length && 'fill-rose-500 text-rose-500')} />{p.reactions}</span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted"><MessageCircle className="size-4" />{p.comments}</span>
                  </div>
                </Link>
              ))}
              {(posts.data?.pages ?? 1) > 1 && (
                <div className="flex justify-center gap-2 pt-2">
                  <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{t('Newer', 'नई')}</Button>
                  <span className="self-center text-sm font-bold text-muted">{page} / {posts.data?.pages}</span>
                  <Button size="sm" variant="secondary" disabled={page >= (posts.data?.pages ?? 1)} onClick={() => setPage((p) => p + 1)}>{t('Older', 'पुरानी')}</Button>
                </div>
              )}
            </div>
          )}
        </div>
        <aside className="space-y-4">
          <Card className="p-5">
            <div className="font-display text-lg font-bold">{t('Community promise', 'समुदाय का वादा')}</div>
            <ul className="mt-2 space-y-2 text-sm text-ink/80">
              <li>💛 {t('Be kind. Everyone\'s body and journey is different.', 'दयालु रहें। हर शरीर और यात्रा अलग है।')}</li>
              <li>🔒 {t('Never share phone numbers or addresses publicly.', 'फ़ोन नंबर या पता कभी सार्वजनिक न करें।')}</li>
              <li>🩺 {t('Share experiences, not prescriptions. Verified doctors are marked.', 'अनुभव साझा करें, दवाएँ नहीं। सत्यापित डॉक्टर चिह्नित हैं।')}</li>
              <li>🚩 {t('Report anything harmful — our moderators review quickly.', 'कुछ भी नुकसानदायक हो तो रिपोर्ट करें — मॉडरेटर जल्दी देखते हैं।')}</li>
            </ul>
          </Card>
          {user && (
            <Card className="flex items-center gap-3 p-5">
              <EyeOff className="size-5 text-teal-700" />
              <div className="text-sm">
                {t('You appear as', 'आप दिखती हैं:')} <b className="text-teal-700">{user.alias}</b>
              </div>
            </Card>
          )}
        </aside>
      </div>
      <NewPost open={open} onClose={() => setOpen(false)} tags={tags} />
    </div>
  );
}

function NewPost({ open, onClose, tags }: { open: boolean; onClose: () => void; tags: string[] }) {
  const t = useT();
  const { lang, user } = useApp();
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [anon, setAnon] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  return (
    <Modal open={open} onClose={onClose} title={t('Share with the community', 'समुदाय के साथ साझा करें')} wide>
      <div className="space-y-4">
        <Field label={t('Title', 'शीर्षक')}>
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} placeholder={t('e.g. How do you deal with cramps at work?', 'जैसे काम पर ऐंठन से कैसे निपटती हैं?')} />
        </Field>
        <Field label={t('Your story or question', 'आपकी कहानी या सवाल')}>
          <textarea className="field min-h-36" value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} />
        </Field>
        <div>
          <span className="label">{t('Topics (up to 3)', 'विषय (3 तक)')}</span>
          <div className="flex flex-wrap gap-2">
            {tags.map((tg) => (
              <button key={tg} onClick={() => setSel((s) => (s.includes(tg) ? s.filter((x) => x !== tg) : s.length < 3 ? [...s, tg] : s))} className={clsx('chip !text-xs', sel.includes(tg) && 'chip-on')}>{lang === 'hi' ? TAG_HI[tg] ?? tg : tg}</button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-3 rounded-xl bg-teal-50 p-3 text-sm font-semibold">
          <input type="checkbox" className="size-4 accent-teal-700" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
          {t(`Post anonymously as ${user?.alias}`, `${user?.alias} नाम से गुमनाम पोस्ट करें`)}
        </label>
        <ErrorNote error={error} />
        <Button
          className="w-full"
          loading={busy}
          disabled={title.trim().length < 5 || body.trim().length < 10 || !sel.length}
          onClick={async () => {
            setBusy(true);
            setError(null);
            try {
              const r = await api.post<{ moderated: boolean }>('/community/posts', { title, body, tags: sel, anonymous: anon });
              qc.invalidateQueries({ queryKey: ['posts'] });
              toast[r.moderated ? 'info' : 'success'](r.moderated ? t('Your post will appear after a quick review.', 'आपकी पोस्ट समीक्षा के बाद दिखेगी।') : t('Posted! Thank you for sharing 💛', 'पोस्ट हो गई! साझा करने के लिए धन्यवाद 💛'));
              setTitle('');
              setBody('');
              setSel([]);
              onClose();
            } catch (e) {
              setError(e);
            } finally {
              setBusy(false);
            }
          }}
        >
          {t('Post', 'पोस्ट करें')}
        </Button>
      </div>
    </Modal>
  );
}
