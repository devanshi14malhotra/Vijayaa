import { Link, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  PenLine, MessageCircleHeart, Wind, Stethoscope, Sparkles, AlertTriangle, TrendingUp, Lightbulb, Flame, CalendarClock, HeartHandshake, Package, Phone, BookOpen, ArrowRight, Video, Users, MapPin,
} from 'lucide-react';
import clsx from 'clsx';
import { api } from '../lib/api';
import { useApp, usePick, useT } from '../store/app';
import { Card, LinkButton, Spinner, Badge } from '../components/ui';
import { CycleRing, RingLegend } from '../components/CycleRing';
import { PHASE_INFO, SYMPTOM_LABELS, fmtDate, fmtDateTime, todayISO } from '../lib/constants';
import type { InsightsResponse, Prediction } from '../lib/types';

interface ModuleLite { slug: string; titleEn: string; titleHi: string; descEn: string; descHi: string; color: string; stages: string[]; articleCount: number; completed: number }
interface Appt { id: string; code: string; startsAt: string; mode: string; status: string; doctor: { user: { name: string } } }

function InsightCard({ kind, title, text, tone }: { kind: string; title: string; text: string; tone: string }) {
  const Icon = kind === 'prediction' ? Sparkles : kind === 'alert' ? AlertTriangle : kind === 'trend' ? TrendingUp : kind === 'streak' ? Flame : Lightbulb;
  return (
    <div className={clsx('flex gap-3 rounded-2xl p-4', tone === 'warning' ? 'bg-saffron-50' : tone === 'positive' ? 'bg-teal-50' : 'bg-rose-50/70')}>
      <Icon className={clsx('mt-0.5 size-5 shrink-0', tone === 'warning' ? 'text-saffron-600' : tone === 'positive' ? 'text-teal-700' : 'text-rose-500')} />
      <div>
        <div className="font-bold">{title}</div>
        <p className="text-sm text-ink/80">{text}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const t = useT();
  const pick = usePick();
  const { user, lang } = useApp();
  const isUser = user?.role === 'USER';
  const stage = user?.profile?.lifeStage ?? 'MENSTRUATING';
  const rural = user?.profile?.areaType === 'RURAL';
  const tracksCycle = isUser && !['PRE_MENARCHE', 'SUPPORTER'].includes(stage);

  const insights = useQuery({ queryKey: ['insights', 30], queryFn: () => api.get<InsightsResponse>('/track/insights?window=30'), enabled: !!isUser });
  const modules = useQuery({ queryKey: ['modules'], queryFn: () => api.get<{ modules: ModuleLite[] }>('/content/modules') });
  const appts = useQuery({ queryKey: ['appointments'], queryFn: () => api.get<{ appointments: Appt[] }>('/care/appointments') });
  const today = useQuery({ queryKey: ['log', todayISO()], queryFn: () => api.get<{ log: unknown }>(`/track/logs/${todayISO()}`), enabled: !!isUser });

  if (user?.role === 'DOCTOR') return <Navigate to="/doctor" replace />;
  if (user?.role === 'ASHA') return <Navigate to="/asha-portal" replace />;
  if (user?.role === 'ADMIN') return <Navigate to="/admin" replace />;

  const p: Prediction | undefined = insights.data?.prediction;
  const phase = PHASE_INFO[p?.phase ?? 'unknown'];
  const upcoming = appts.data?.appointments.filter((a) => a.status !== 'CANCELLED' && new Date(a.startsAt).getTime() > Date.now() - 3600000).sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))[0];
  const recommended = (modules.data?.modules ?? []).filter((m) => m.stages.includes(stage)).slice(0, 4);
  const hour = new Date().getHours();
  const greet = hour < 12 ? t('Good morning', 'सुप्रभात') : hour < 17 ? t('Good afternoon', 'नमस्ते') : t('Good evening', 'शुभ संध्या');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-fade-up">
          <div className="text-sm font-bold text-saffron-600">{fmtDate(new Date(), lang, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            {greet}, {user?.name.split(' ')[0]} 🌸
          </h1>
        </div>
        {isUser && !today.data?.log && (
          <LinkButton to="/track/log" variant="rose" icon={<PenLine className="size-4" />}>
            {t('Log how you feel today', 'आज कैसा महसूस हो रहा है, दर्ज करें')}
          </LinkButton>
        )}
      </div>

      {rural && (
        <Card className="flex flex-col gap-3 border-saffron-300 bg-saffron-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <HeartHandshake className="mt-0.5 size-6 shrink-0 text-saffron-600" />
            <div>
              <div className="font-bold">{t('Help close to home', 'घर के पास मदद')}</div>
              <div className="text-sm text-ink/80">{t('Talk to your ASHA didi, find the nearest PHC, or request free pads — all free.', 'अपनी आशा दीदी से बात करें, नज़दीकी PHC खोजें, या मुफ़्त पैड माँगें — सब मुफ़्त।')}</div>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <LinkButton to="/rural" size="sm" variant="saffron" icon={<Phone className="size-4" />}>{t('ASHA call-back', 'आशा कॉल-बैक')}</LinkButton>
            <LinkButton to="/outreach/request" size="sm" variant="secondary" icon={<Package className="size-4" />}>{t('Request pads', 'पैड माँगें')}</LinkButton>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        {tracksCycle ? (
          <Card className="flex flex-col items-center p-6">
            {insights.isLoading ? (
              <Spinner />
            ) : p ? (
              <>
                <CycleRing p={p} />
                <div className="mt-3">
                  <RingLegend />
                </div>
                <div className="mt-5 grid w-full grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-cream p-2.5">
                    <div className="text-[11px] font-semibold text-muted">{t('Cycle day', 'चक्र दिन')}</div>
                    <div className="text-lg font-extrabold">{p.currentCycleDay ?? '—'}</div>
                  </div>
                  <div className="rounded-xl bg-cream p-2.5">
                    <div className="text-[11px] font-semibold text-muted">{t('Next period', 'अगला पीरियड')}</div>
                    <div className="text-lg font-extrabold">{p.nextPeriodStart ? fmtDate(p.nextPeriodStart, lang) : '—'}</div>
                  </div>
                  <div className="rounded-xl bg-cream p-2.5">
                    <div className="text-[11px] font-semibold text-muted">{stage === 'TRYING_TO_CONCEIVE' ? t('Fertile from', 'फ़र्टाइल से') : t('Avg cycle', 'औसत चक्र')}</div>
                    <div className="text-lg font-extrabold">{stage === 'TRYING_TO_CONCEIVE' && p.fertileWindow ? fmtDate(p.fertileWindow.start, lang) : `${p.avgCycleLength}${t('d', ' दिन')}`}</div>
                  </div>
                </div>
                <p className="mt-4 rounded-xl px-3 py-2 text-center text-sm" style={{ background: `${phase.color}14` }}>
                  {lang === 'hi' ? phase.tipHi : phase.tipEn}
                </p>
                <div className="mt-4 flex gap-2">
                  <LinkButton to="/track" size="sm" variant="secondary">{t('Open tracker', 'ट्रैकर खोलें')}</LinkButton>
                  <LinkButton to="/insights" size="sm" variant="ghost">{t('See insights →', 'इनसाइट्स देखें →')}</LinkButton>
                </div>
              </>
            ) : null}
          </Card>
        ) : (
          <Card className="p-6">
            <div className="font-display text-2xl font-bold">{stage === 'PRE_MENARCHE' ? t('Getting ready for your first period', 'पहले पीरियड की तैयारी') : t('Learn how to support', 'साथ देना सीखें')}</div>
            <p className="mt-2 text-muted">
              {stage === 'PRE_MENARCHE'
                ? t('Periods are a healthy part of growing up. Start with the First Period Guide, pack your period kit, and ask Sakhi anything.', 'पीरियड बड़े होने का स्वस्थ हिस्सा है। पहला पीरियड गाइड पढ़ें, पीरियड किट तैयार करें, और सखी से कुछ भी पूछें।')
                : t('Understanding periods, PCOS and menopause helps you support the women in your life — and break stigma at home.', 'पीरियड, PCOS और मेनोपॉज़ समझना आपको अपने जीवन की महिलाओं का साथ देने और घर में कलंक तोड़ने में मदद करता है।')}
            </p>
            {stage === 'PRE_MENARCHE' && (
              <ul className="mt-4 space-y-2 text-sm">
                {[t('2–3 sanitary pads in a pouch', 'थैली में 2–3 सैनिटरी पैड'), t('A spare pair of underwear', 'एक अतिरिक्त अंडरवियर'), t('Tissues & a paper bag', 'टिश्यू और काग़ज़ की थैली')].map((x) => (
                  <li key={x} className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 font-semibold">🎒 {x}</li>
                ))}
              </ul>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <LinkButton to={stage === 'PRE_MENARCHE' ? '/learn/first-period' : '/learn/supporters'} icon={<BookOpen className="size-4" />}>
                {t('Start learning', 'सीखना शुरू करें')}
              </LinkButton>
              {user?.role === 'VOLUNTEER' && <LinkButton to="/outreach" variant="saffron">{t('Volunteer dashboard', 'स्वयंसेवक डैशबोर्ड')}</LinkButton>}
            </div>
          </Card>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { to: isUser ? '/track/log' : '/learn', icon: PenLine, label: isUser ? t('Log today', 'आज दर्ज करें') : t('Learn', 'सीखें'), color: 'bg-rose-50 text-rose-600' },
              { to: '/sakhi', icon: MessageCircleHeart, label: t('Ask Sakhi', 'सखी से पूछें'), color: 'bg-saffron-50 text-saffron-600' },
              { to: '/wellness/relief', icon: Wind, label: t('Quick relief', 'तुरंत राहत'), color: 'bg-teal-50 text-teal-700' },
              { to: '/doctors', icon: Stethoscope, label: t('See a doctor', 'डॉक्टर से मिलें'), color: 'bg-violet-50 text-violet-700' },
            ].map((a) => (
              <Link key={a.to} to={a.to} className="card flex flex-col items-center gap-2 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className={`grid size-11 place-items-center rounded-xl ${a.color}`}>
                  <a.icon className="size-5" />
                </div>
                <span className="text-sm font-bold">{a.label}</span>
              </Link>
            ))}
          </div>

          {upcoming && (
            <Card className="flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-xl bg-teal-50 text-teal-700">
                  <CalendarClock className="size-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-muted">{t('Upcoming consult', 'आगामी परामर्श')}</div>
                  <div className="font-bold">{upcoming.doctor.user.name}</div>
                  <div className="text-sm text-muted">{fmtDateTime(upcoming.startsAt, lang)}</div>
                </div>
              </div>
              {upcoming.mode === 'VIDEO' ? (
                <LinkButton to={`/consult/${upcoming.id}`} size="sm" icon={<Video className="size-4" />}>{t('Join', 'जुड़ें')}</LinkButton>
              ) : (
                <LinkButton to="/appointments" size="sm" variant="secondary">{t('View', 'देखें')}</LinkButton>
              )}
            </Card>
          )}

          {isUser && (
            <Card className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="font-display text-xl font-bold">{t('Your insights', 'आपकी इनसाइट्स')}</div>
                {insights.data && insights.data.streak > 0 && <Badge tone="saffron"><Flame className="size-3" /> {insights.data.streak} {t('day streak', 'दिन लगातार')}</Badge>}
              </div>
              {insights.isLoading && <Spinner />}
              {insights.data && insights.data.insights.length === 0 && (
                <p className="text-sm text-muted">{t('Log for a few days and Vijayaa will start spotting your patterns — like which symptoms peak before your period.', 'कुछ दिन दर्ज करें और विजया आपके पैटर्न पहचानने लगेगा — जैसे पीरियड से पहले कौन से लक्षण बढ़ते हैं।')}</p>
              )}
              <div className="space-y-2.5">
                {insights.data?.insights.slice(0, 3).map((i) => <InsightCard key={i.title} {...i} />)}
              </div>
              {insights.data && insights.data.topSymptoms.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{t('Most logged (30 days)', 'सबसे ज़्यादा दर्ज (30 दिन)')}</div>
                  <div className="flex flex-wrap gap-2">
                    {insights.data.topSymptoms.map((s) => (
                      <span key={s.key} className="chip">
                        {SYMPTOM_LABELS[s.key]?.emoji} {SYMPTOM_LABELS[s.key]?.[lang] ?? s.key} <span className="text-muted">{s.avg}/5</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {insights.data?.tip && (
                <div className="mt-4 flex gap-3 rounded-2xl border border-dashed border-teal-200 p-4">
                  <Lightbulb className="mt-0.5 size-5 shrink-0 text-teal-700" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-teal-700">{t('Tip of the day', 'आज की सलाह')}</div>
                    <p className="text-sm">{insights.data.tip}</p>
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-2xl font-bold">{t('Recommended for you', 'आपके लिए सुझाव')}</h2>
          <Link to="/learn" className="text-sm font-bold text-teal-700">{t('All lessons →', 'सभी पाठ →')}</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((m) => (
            <Link key={m.slug} to={`/learn/${m.slug}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="h-1.5" style={{ background: m.color }} />
              <div className="p-4">
                <div className="font-display text-lg font-bold leading-snug">{pick(m, 'title')}</div>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{pick(m, 'desc')}</p>
                <div className="mt-3 flex items-center justify-between text-xs font-bold text-muted">
                  <span>{m.completed}/{m.articleCount} {t('done', 'पूरे')}</span>
                  <ArrowRight className="size-4 text-teal-700 transition group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link to="/community" className="card flex items-start gap-3 p-5 hover:shadow-lift">
          <Users className="mt-0.5 size-6 text-rose-500" />
          <div>
            <div className="font-bold">{t('You\'re not alone', 'आप अकेली नहीं हैं')}</div>
            <p className="text-sm text-muted">{t('Read and share stories anonymously in the community.', 'समुदाय में गुमनाम रूप से कहानियाँ पढ़ें और साझा करें।')}</p>
          </div>
        </Link>
        <Link to="/care" className="card flex items-start gap-3 p-5 hover:shadow-lift">
          <MapPin className="mt-0.5 size-6 text-teal-700" />
          <div>
            <div className="font-bold">{t('Care near you', 'पास में देखभाल')}</div>
            <p className="text-sm text-muted">{t('PHCs, hospitals, pharmacies and ₹1 pad centres on a map.', 'PHC, अस्पताल, दवा दुकानें और ₹1 पैड केंद्र नक्शे पर।')}</p>
          </div>
        </Link>
        <Link to="/outreach" className="card flex items-start gap-3 p-5 hover:shadow-lift">
          <Package className="mt-0.5 size-6 text-saffron-600" />
          <div>
            <div className="font-bold">{t('Pad drives & sessions', 'पैड ड्राइव और सत्र')}</div>
            <p className="text-sm text-muted">{t('Join an event near you or volunteer to help.', 'पास के कार्यक्रम से जुड़ें या मदद के लिए स्वयंसेवा करें।')}</p>
          </div>
        </Link>
      </section>
    </div>
  );
}
