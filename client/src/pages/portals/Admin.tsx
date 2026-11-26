import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Users, ShieldAlert, MessageSquareWarning, CalendarCheck, Package, Cpu, CheckCircle2, XCircle, BadgeCheck, MapPin } from 'lucide-react';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, Empty, PageHeader, Segmented, Spinner, Stat, toast } from '../../components/ui';
import { FACILITY_TYPES, STAGES, fmtDate, timeAgo } from '../../lib/constants';

interface Stats {
  byRole: Record<string, number>; byStage: Record<string, number>; byArea: Record<string, number>; logs30: number; newUsers30: number; posts: number; pendingPosts: number; pendingQs: number; openReports: number; appts: number; padOpen: number; feedbackOpen: number;
  signupsDaily: { date: string; count: number }[];
  aiUsage: { provider: string; ok: boolean; _count: number }[];
  aiKeys: { id: string; kind: string; model: string; uses: number; failures: number; coolingDownForSec: number; lastError: string | null; lastUsedAt: string | null }[];
}
interface AdminUser { id: string; name: string; email: string; role: string; verified: boolean; createdAt: string; phone: string | null; doctorProfile: { specialization: string; qualifications: string; clinicName: string; city: string; experienceYrs: number } | null; ashaProfile: { village: string; district: string; state: string; role: string } | null }
interface Mod { posts: { id: string; title: string; body: string; flagReason: string | null; author: { name: string; alias: string } }[]; comments: { id: string; body: string; post: { id: string; title: string }; author: { alias: string } }[]; questions: { id: string; publicId: string; body: string; flagReason: string | null }[]; reports: { id: string; reason: string; createdAt: string; post: { id: string; title: string; status: string } | null; reporter: { alias: string } }[] }
interface Fb { id: string; kind: string; message: string; rating: number | null; resolved: boolean; createdAt: string; user: { name: string } | null }
interface Fac { id: string; name: string; type: string; address: string; district: string; state: string; createdAt: string }

export default function Admin() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const qc = useQueryClient();
  const [tab, setTab] = useState<'overview' | 'verify' | 'moderate' | 'feedback'>('overview');
  const stats = useQuery({ queryKey: ['admin-stats'], queryFn: () => api.get<Stats>('/admin/stats'), refetchInterval: 60000 });
  const pending = useQuery({ queryKey: ['admin-unverified'], queryFn: () => api.get<{ users: AdminUser[] }>('/admin/users?unverified=true'), enabled: tab === 'verify' || tab === 'overview' });
  const facs = useQuery({ queryKey: ['admin-facilities'], queryFn: () => api.get<{ facilities: Fac[] }>('/admin/facilities'), enabled: tab === 'verify' });
  const mod = useQuery({ queryKey: ['admin-mod'], queryFn: () => api.get<Mod>('/admin/moderation'), enabled: tab === 'moderate' });
  const fb = useQuery({ queryKey: ['admin-fb'], queryFn: () => api.get<{ feedback: Fb[] }>('/admin/feedback'), enabled: tab === 'feedback' });
  const s = stats.data;
  const refresh = () => ['admin-stats', 'admin-unverified', 'admin-mod', 'admin-fb', 'admin-facilities'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const decide = async (path: string, status: 'APPROVED' | 'REJECTED') => {
    await api.patch(path, { status });
    toast.success(status === 'APPROVED' ? t('Approved', 'स्वीकृत') : t('Rejected', 'अस्वीकृत'));
    refresh();
  };
  const totalUsers = s ? Object.values(s.byRole).reduce((a, b) => a + b, 0) : 0;

  return (
    <div>
      <PageHeader eyebrow={t('Admin', 'एडमिन')} title={t('Vijayaa control room', 'विजया नियंत्रण कक्ष')} />
      <Segmented
        className="mb-5"
        value={tab}
        onChange={setTab}
        options={[
          { id: 'overview', label: t('Overview', 'अवलोकन') },
          { id: 'verify', label: <>{t('Verification', 'सत्यापन')} {(pending.data?.users.length ?? 0) > 0 && <Badge tone="rose">{pending.data!.users.length}</Badge>}</> },
          { id: 'moderate', label: <>{t('Moderation', 'मॉडरेशन')} {s && s.pendingPosts + s.pendingQs + s.openReports > 0 && <Badge tone="rose">{s.pendingPosts + s.pendingQs + s.openReports}</Badge>}</> },
          { id: 'feedback', label: t('Feedback', 'सुझाव') },
        ]}
      />

      {tab === 'overview' && (stats.isLoading ? <Spinner /> : s && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label={t('Total accounts', 'कुल खाते')} value={totalUsers} hint={`+${s.newUsers30} ${t('in 30 days', '30 दिन में')}`} icon={<Users className="size-5" />} />
            <Stat label={t('Logs (30 days)', 'लॉग (30 दिन)')} value={s.logs30} icon={<CalendarCheck className="size-5" />} tone="violet" />
            <Stat label={t('Appointments', 'अपॉइंटमेंट')} value={s.appts} icon={<CalendarCheck className="size-5" />} tone="saffron" />
            <Stat label={t('Open pad requests', 'खुले पैड अनुरोध')} value={s.padOpen} icon={<Package className="size-5" />} tone="rose" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <div className="mb-3 font-display text-lg font-bold">{t('Daily sign-ups (30 days)', 'दैनिक साइन-अप (30 दिन)')}</div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={s.signupsDaily} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                    <CartesianGrid stroke="#EFE6DA" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(v) => fmtDate(v, lang)} minTickGap={28} tick={{ fill: '#8A7F75', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#8A7F75', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip labelFormatter={(v) => fmtDate(String(v), lang, { day: 'numeric', month: 'long' })} cursor={{ fill: '#F6ECDF' }} />
                    <Bar dataKey="count" name={t('Sign-ups', 'साइन-अप')} fill="#137269" radius={[4, 4, 0, 0]} maxBarSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="p-5">
              <div className="mb-3 font-display text-lg font-bold">{t('Who uses Vijayaa', 'विजया कौन इस्तेमाल करता है')}</div>
              <div className="grid grid-cols-2 gap-6 text-sm">
                <div>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{t('Life stage', 'पड़ाव')}</div>
                  {STAGES.map((st) => (
                    <div key={st.id} className="mb-1.5">
                      <div className="flex justify-between"><span>{st.emoji} {st[lang]}</span><b>{s.byStage[st.id] ?? 0}</b></div>
                      <div className="h-1.5 rounded-full bg-sand"><div className="h-full rounded-full bg-rose-500" style={{ width: `${((s.byStage[st.id] ?? 0) / Math.max(1, ...Object.values(s.byStage))) * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{t('Area', 'क्षेत्र')}</div>
                  {(['URBAN', 'RURAL', 'UNKNOWN'] as const).map((a) => <div key={a} className="flex justify-between py-0.5"><span>{{ URBAN: t('Urban', 'शहरी'), RURAL: t('Rural', 'ग्रामीण'), UNKNOWN: t('Not set', 'तय नहीं') }[a]}</span><b>{s.byArea[a] ?? 0}</b></div>)}
                  <div className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-muted">{t('Roles', 'भूमिकाएँ')}</div>
                  {Object.entries(s.byRole).map(([r, n]) => <div key={r} className="flex justify-between py-0.5"><span>{r}</span><b>{n}</b></div>)}
                </div>
              </div>
            </Card>
          </div>
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2 font-display text-lg font-bold"><Cpu className="size-5 text-teal-700" />{t('AI providers (rotation)', 'AI प्रदाता (रोटेशन)')}</div>
            {s.aiKeys.length === 0 ? (
              <p className="text-sm text-muted">{t('No AI keys configured — Sakhi is using the built-in rule-based answers. Add GROQ_API_KEY_1/2 and GEMINI_API_KEY to server/.env.', 'कोई AI कुंजी नहीं — सखी अंतर्निहित नियम-आधारित जवाब दे रही है। server/.env में GROQ_API_KEY_1/2 और GEMINI_API_KEY जोड़ें।')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr><th className="py-2">{t('Key', 'कुंजी')}</th><th>{t('Model', 'मॉडल')}</th><th>{t('Uses', 'उपयोग')}</th><th>{t('Failures', 'विफल')}</th><th>{t('Status', 'स्थिति')}</th><th>{t('Last error', 'अंतिम त्रुटि')}</th></tr></thead>
                  <tbody>
                    {s.aiKeys.map((k) => (
                      <tr key={k.id} className="border-t border-line">
                        <td className="py-2 font-bold">{k.id}</td>
                        <td>{k.model}</td>
                        <td>{k.uses}</td>
                        <td>{k.failures}</td>
                        <td>{k.coolingDownForSec > 0 ? <Badge tone="saffron">{t('cooling', 'ठंडा हो रहा')} {k.coolingDownForSec}s</Badge> : <Badge tone="green">{t('ready', 'तैयार')}</Badge>}</td>
                        <td className="max-w-xs truncate text-xs text-muted" title={k.lastError ?? ''}>{k.lastError ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.aiUsage.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {s.aiUsage.map((u) => <Badge key={`${u.provider}-${u.ok}`} tone={u.ok ? 'teal' : 'red'}>{u.provider}: {u._count} {u.ok ? t('ok', 'सफल') : t('failed', 'विफल')}</Badge>)}
              </div>
            )}
          </Card>
        </div>
      ))}

      {tab === 'verify' && (
        <div className="space-y-6">
          {pending.isLoading ? <Spinner /> : (pending.data?.users.length ?? 0) === 0 ? <Empty icon={<BadgeCheck className="size-6" />} title={t('No experts waiting for verification', 'कोई विशेषज्ञ सत्यापन की प्रतीक्षा में नहीं')} /> : (
            <div className="grid gap-3 md:grid-cols-2">
              {pending.data!.users.map((u) => (
                <Card key={u.id} className="p-5">
                  <div className="flex items-center gap-2 font-bold">{u.name} <Badge tone="violet">{u.role}</Badge></div>
                  <div className="text-sm text-muted">{u.email}{u.phone ? ` · ${u.phone}` : ''}</div>
                  {u.doctorProfile && <p className="mt-2 text-sm">{u.doctorProfile.specialization} · {u.doctorProfile.qualifications} · {u.doctorProfile.experienceYrs} {t('yrs', 'वर्ष')}<br />{u.doctorProfile.clinicName}, {u.doctorProfile.city}</p>}
                  {u.ashaProfile && <p className="mt-2 text-sm">{u.ashaProfile.role} · {u.ashaProfile.village}, {u.ashaProfile.district}, {u.ashaProfile.state}</p>}
                  <p className="mt-2 text-xs text-muted">{t('Verify registration (e.g. NMC/state medical council number) before approving.', 'स्वीकृति से पहले पंजीकरण (जैसे NMC/राज्य चिकित्सा परिषद संख्या) जाँचें।')}</p>
                  <Button className="mt-3" size="sm" icon={<BadgeCheck className="size-4" />} onClick={async () => { await api.patch(`/admin/users/${u.id}`, { verified: true }); toast.success(t('Verified', 'सत्यापित')); refresh(); }}>{t('Verify', 'सत्यापित करें')}</Button>
                </Card>
              ))}
            </div>
          )}
          <div>
            <h2 className="mb-3 text-xl font-bold">{t('Health centres submitted by ASHA workers', 'आशा द्वारा भेजे गए स्वास्थ्य केंद्र')}</h2>
            {(facs.data?.facilities.length ?? 0) === 0 ? <p className="text-sm text-muted">{t('None pending.', 'कोई लंबित नहीं।')}</p> : (
              <div className="grid gap-3 md:grid-cols-2">
                {facs.data!.facilities.map((f) => (
                  <Card key={f.id} className="p-4">
                    <div className="font-bold">{f.name}</div>
                    <div className="text-sm text-muted"><MapPin className="mr-1 inline size-3.5" />{FACILITY_TYPES[f.type]?.[lang]} · {f.address}, {f.district}, {f.state}</div>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" onClick={async () => { await api.patch(`/admin/facilities/${f.id}`, { verified: true }); refresh(); }}>{t('Approve', 'स्वीकृत')}</Button>
                      <Button size="sm" variant="ghost" onClick={async () => { await api.del(`/admin/facilities/${f.id}`); refresh(); }}>{t('Remove', 'हटाएँ')}</Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'moderate' && (mod.isLoading ? <Spinner /> : mod.data && (
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-xl font-bold"><ShieldAlert className="size-5 text-saffron-600" />{t('Held posts', 'रोकी गई पोस्ट')} ({mod.data.posts.length})</h2>
            {mod.data.posts.length === 0 ? <p className="text-sm text-muted">{t('Nothing held.', 'कुछ नहीं रोका गया।')}</p> : mod.data.posts.map((p) => (
              <Card key={p.id} className="mb-3 p-4">
                <div className="text-xs text-muted">{p.author.alias} ({p.author.name}) · {t('flag:', 'कारण:')} <b>{p.flagReason ?? '—'}</b></div>
                <div className="mt-1 font-bold">{p.title}</div>
                <p className="mt-1 whitespace-pre-wrap text-sm">{p.body}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" icon={<CheckCircle2 className="size-4" />} onClick={() => decide(`/admin/moderation/posts/${p.id}`, 'APPROVED')}>{t('Approve', 'स्वीकृत')}</Button>
                  <Button size="sm" variant="danger" icon={<XCircle className="size-4" />} onClick={() => decide(`/admin/moderation/posts/${p.id}`, 'REJECTED')}>{t('Reject', 'अस्वीकृत')}</Button>
                </div>
              </Card>
            ))}
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">{t('Held replies', 'रोके गए जवाब')} ({mod.data.comments.length})</h2>
            {mod.data.comments.map((c) => (
              <Card key={c.id} className="mb-3 p-4">
                <div className="text-xs text-muted">{c.author.alias} {t('on', 'पर')} <Link className="font-bold text-teal-700" to={`/community/${c.post.id}`}>{c.post.title}</Link></div>
                <p className="mt-1 text-sm">{c.body}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={() => decide(`/admin/moderation/comments/${c.id}`, 'APPROVED')}>{t('Approve', 'स्वीकृत')}</Button>
                  <Button size="sm" variant="danger" onClick={() => decide(`/admin/moderation/comments/${c.id}`, 'REJECTED')}>{t('Reject', 'अस्वीकृत')}</Button>
                </div>
              </Card>
            ))}
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">{t('Held questions', 'रोके गए सवाल')} ({mod.data.questions.length})</h2>
            {mod.data.questions.map((q) => (
              <Card key={q.id} className="mb-3 p-4">
                <div className="text-xs text-muted">{q.publicId} · {t('flag:', 'कारण:')} <b>{q.flagReason ?? '—'}</b></div>
                <p className="mt-1 text-sm">{q.body}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={() => decide(`/admin/moderation/questions/${q.id}`, 'APPROVED')}>{t('Approve', 'स्वीकृत')}</Button>
                  <Button size="sm" variant="danger" onClick={() => decide(`/admin/moderation/questions/${q.id}`, 'REJECTED')}>{t('Reject', 'अस्वीकृत')}</Button>
                </div>
              </Card>
            ))}
          </section>
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-xl font-bold"><MessageSquareWarning className="size-5 text-rose-500" />{t('User reports', 'उपयोगकर्ता रिपोर्ट')} ({mod.data.reports.length})</h2>
            {mod.data.reports.map((r) => (
              <Card key={r.id} className="mb-3 flex items-center justify-between gap-3 p-4">
                <div className="text-sm">
                  <b>{r.reason}</b> — {r.post ? <Link className="font-semibold text-teal-700" to={`/community/${r.post.id}`}>{r.post.title}</Link> : t('comment', 'टिप्पणी')} <span className="text-xs text-muted">· {r.reporter.alias} · {timeAgo(r.createdAt, lang)}</span>
                </div>
                <div className="flex gap-2">
                  {r.post && r.post.status !== 'REJECTED' && <Button size="sm" variant="danger" onClick={() => decide(`/admin/moderation/posts/${r.post!.id}`, 'REJECTED')}>{t('Remove post', 'पोस्ट हटाएँ')}</Button>}
                  <Button size="sm" variant="secondary" onClick={async () => { await api.patch(`/admin/moderation/reports/${r.id}`); refresh(); }}>{t('Dismiss', 'ख़ारिज')}</Button>
                </div>
              </Card>
            ))}
          </section>
        </div>
      ))}

      {tab === 'feedback' && (fb.isLoading ? <Spinner /> : (
        <div className="space-y-3">
          {fb.data?.feedback.length === 0 && <Empty title={t('No feedback yet', 'अभी कोई सुझाव नहीं')} />}
          {fb.data?.feedback.map((f) => (
            <Card key={f.id} className="flex items-start justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted"><Badge tone="violet">{f.kind}</Badge>{f.rating && <span>{'⭐'.repeat(f.rating)}</span>}<span>{f.user?.name ?? t('Guest', 'मेहमान')} · {timeAgo(f.createdAt, lang)}</span></div>
                <p className="mt-1 whitespace-pre-wrap text-sm">{f.message}</p>
              </div>
              {!f.resolved ? <Button size="sm" variant="secondary" onClick={async () => { await api.patch(`/admin/feedback/${f.id}`); refresh(); }}>{t('Resolve', 'हल')}</Button> : <Badge tone="green">{t('Resolved', 'हल')}</Badge>}
            </Card>
          ))}
        </div>
      ))}
    </div>
  );
}
