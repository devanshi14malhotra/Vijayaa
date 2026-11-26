import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Droplet, PenLine, Trash2, Bell, Plus, CircleStop, FileText, LineChart } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Button, Card, Modal, PageHeader, Spinner, Badge, Field, toast, LinkButton, Empty } from '../../components/ui';
import { CycleRing, RingLegend } from '../../components/CycleRing';
import { FLOWS, addDaysISO, fmtDate, isoOf, todayISO } from '../../lib/constants';
import type { CycleLog, DailyLog, Prediction } from '../../lib/types';

interface Reminder { id: string; kind: string; title: string; time: string; days: string[]; active: boolean }

export default function Track() {
  const t = useT();
  const { lang, user } = useApp();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState<string | null>(null);
  const [remOpen, setRemOpen] = useState(false);

  const cyclesQ = useQuery({ queryKey: ['cycles'], queryFn: () => api.get<{ cycles: CycleLog[]; prediction: Prediction }>('/track/cycles') });
  const from = isoOf(new Date(month.getFullYear(), month.getMonth() - 1, 1));
  const to = isoOf(new Date(month.getFullYear(), month.getMonth() + 2, 0));
  const logsQ = useQuery({ queryKey: ['logs', from, to], queryFn: () => api.get<{ logs: DailyLog[] }>(`/track/logs?from=${from}&to=${to}`) });
  const remQ = useQuery({ queryKey: ['reminders'], queryFn: () => api.get<{ reminders: Reminder[] }>('/track/reminders') });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['cycles'] });
    qc.invalidateQueries({ queryKey: ['insights'] });
    qc.invalidateQueries({ queryKey: ['logs'] });
  };
  const startPeriod = useMutation({
    mutationFn: (date: string) => api.post('/track/cycles', { startDate: date }),
    onSuccess: () => {
      invalidate();
      toast.success(t('Period logged. Take care of yourself 💗', 'पीरियड दर्ज हुआ। अपना ख़याल रखें 💗'));
      setSelected(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const endPeriod = useMutation({
    mutationFn: (date?: string) => api.post('/track/cycles/end', { date }),
    onSuccess: () => {
      invalidate();
      toast.success(t('Period end saved', 'पीरियड ख़त्म होना दर्ज हुआ'));
      setSelected(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const delCycle = useMutation({ mutationFn: (id: string) => api.del(`/track/cycles/${id}`), onSuccess: invalidate });

  const cycles = cyclesQ.data?.cycles ?? [];
  const p = cyclesQ.data?.prediction;
  const logMap = useMemo(() => new Map((logsQ.data?.logs ?? []).map((l) => [l.date, l])), [logsQ.data]);
  const openPeriod = cycles.find((c) => !c.endDate);
  const today = todayISO();

  const periodDays = useMemo(() => {
    const s = new Set<string>();
    for (const c of cycles) {
      const end = c.endDate ?? (p ? addDaysISO(c.startDate, p.avgPeriodLength - 1) : c.startDate);
      for (let d = c.startDate; d <= end && d <= (c.endDate ? end : today); d = addDaysISO(d, 1)) s.add(d);
    }
    return s;
  }, [cycles, p, today]);

  // Predicted cycles for the next ~3 months
  const predicted = useMemo(() => {
    const out: { period: Set<string>; fertile: Set<string>; ov: Set<string>; pms: Set<string> } = { period: new Set(), fertile: new Set(), ov: new Set(), pms: new Set() };
    if (!p?.nextPeriodStart) return out;
    for (let k = 0; k < 4; k++) {
      const ns = addDaysISO(p.nextPeriodStart, k * p.avgCycleLength);
      for (let i = 0; i < p.avgPeriodLength; i++) out.period.add(addDaysISO(ns, i));
      const ovd = addDaysISO(ns, -14);
      out.ov.add(ovd);
      for (let i = -5; i <= 1; i++) out.fertile.add(addDaysISO(ovd, i));
      for (let i = -5; i <= -1; i++) out.pms.add(addDaysISO(ns, i));
    }
    // current cycle's fertile window if still ahead
    if (p.fertileWindow) for (let d = p.fertileWindow.start; d <= p.fertileWindow.end; d = addDaysISO(d, 1)) out.fertile.add(d);
    if (p.ovulationDate) out.ov.add(p.ovulationDate);
    return out;
  }, [p]);

  const firstDow = (month.getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => isoOf(new Date(month.getFullYear(), month.getMonth(), i + 1)))];
  const dows = lang === 'hi' ? ['सो', 'मं', 'बु', 'गु', 'शु', 'श', 'र'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const stage = user?.profile?.lifeStage;

  if (cyclesQ.isLoading) return <Spinner />;

  return (
    <div>
      <PageHeader
        eyebrow={t('Tracker', 'ट्रैकर')}
        title={t('Your cycle', 'आपका चक्र')}
        subtitle={stage === 'MENOPAUSE' ? t('After menopause, log symptoms daily. Any bleeding should be checked by a doctor.', 'मेनोपॉज़ के बाद रोज़ लक्षण दर्ज करें। कोई भी ब्लीडिंग हो तो डॉक्टर से जाँच कराएँ।') : t('Tap a day to log symptoms or mark your period.', 'लक्षण दर्ज करने या पीरियड चिह्नित करने के लिए किसी दिन पर टैप करें।')}
        action={
          <>
            <LinkButton to="/track/log" variant="rose" icon={<PenLine className="size-4" />}>{t('Log today', 'आज दर्ज करें')}</LinkButton>
            {openPeriod ? (
              <Button variant="secondary" onClick={() => endPeriod.mutate(undefined)} loading={endPeriod.isPending} icon={<CircleStop className="size-4 text-rose-500" />}>{t('Period ended', 'पीरियड ख़त्म')}</Button>
            ) : (
              <Button variant="secondary" onClick={() => startPeriod.mutate(today)} loading={startPeriod.isPending} icon={<Droplet className="size-4 text-rose-500" />}>{t('Period started today', 'आज पीरियड शुरू हुआ')}</Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Card className="p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="rounded-full p-2 hover:bg-sand" aria-label="Previous month">
              <ChevronLeft className="size-5" />
            </button>
            <div className="font-display text-xl font-bold">{month.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' })}</div>
            <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="rounded-full p-2 hover:bg-sand" aria-label="Next month">
              <ChevronRight className="size-5" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted">
            {dows.map((d, i) => <div key={i} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <div key={i} />;
              const isPeriod = periodDays.has(d);
              const isPred = !isPeriod && d > today && predicted.period.has(d);
              const isOv = predicted.ov.has(d) && !isPeriod;
              const isFertile = !isOv && !isPeriod && predicted.fertile.has(d);
              const isPms = !isPeriod && !isPred && predicted.pms.has(d) && d >= today;
              const log = logMap.get(d);
              const future = d > today;
              return (
                <button
                  key={d}
                  onClick={() => setSelected(d)}
                  className={clsx(
                    'relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-bold transition',
                    isPeriod && 'bg-rose-500 text-white hover:bg-rose-600',
                    isPred && 'border-2 border-dashed border-rose-400 text-rose-600',
                    isOv && 'bg-saffron-400 text-ink',
                    isFertile && 'bg-teal-100 text-teal-800',
                    isPms && 'bg-violet-100 text-violet-800',
                    !isPeriod && !isPred && !isOv && !isFertile && !isPms && 'hover:bg-sand',
                    d === today && 'ring-2 ring-teal-700 ring-offset-1',
                    future && !isPred && !isFertile && !isOv && !isPms && 'text-muted',
                  )}
                  aria-label={fmtDate(d, lang, { day: 'numeric', month: 'long' })}
                >
                  {Number(d.slice(8))}
                  {log && <span className={clsx('absolute bottom-1 size-1.5 rounded-full', isPeriod ? 'bg-white' : 'bg-teal-600')} />}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-rose-500" />{t('Period', 'पीरियड')}</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded border-2 border-dashed border-rose-400" />{t('Predicted', 'अनुमानित')}</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-teal-100" />{t('Fertile', 'फ़र्टाइल')}</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-saffron-400" />{t('Ovulation', 'ओव्यूलेशन')}</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-violet-100" />PMS</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-teal-600" />{t('Logged', 'दर्ज')}</span>
          </div>
        </Card>

        <div className="space-y-4">
          {p && (
            <Card className="flex flex-col items-center p-5">
              <CycleRing p={p} size={190} />
              <div className="mt-3"><RingLegend /></div>
              <div className="mt-4 w-full space-y-1.5 text-sm">
                <Row k={t('Average cycle', 'औसत चक्र')} v={`${p.avgCycleLength} ${t('days', 'दिन')}`} />
                <Row k={t('Average period', 'औसत पीरियड')} v={`${p.avgPeriodLength} ${t('days', 'दिन')}`} />
                <Row
                  k={t('Regularity', 'नियमितता')}
                  v={
                    <Badge tone={p.regularity === 'regular' ? 'green' : p.regularity === 'insufficient_data' ? 'neutral' : 'saffron'}>
                      {{ regular: t('Regular', 'नियमित'), somewhat_irregular: t('Somewhat irregular', 'थोड़ा अनियमित'), irregular: t('Irregular', 'अनियमित'), insufficient_data: t('Need 2+ cycles', '2+ चक्र चाहिए') }[p.regularity]}
                    </Badge>
                  }
                />
                {p.nextPeriodStart && <Row k={t('Next period', 'अगला पीरियड')} v={fmtDate(p.nextPeriodStart, lang, { day: 'numeric', month: 'long' })} />}
                {p.fertileWindow && <Row k={t('Fertile window', 'फ़र्टाइल विंडो')} v={`${fmtDate(p.fertileWindow.start, lang)} – ${fmtDate(p.fertileWindow.end, lang)}`} />}
              </div>
              {p.flags.length > 0 && (
                <div className="mt-3 w-full rounded-xl bg-saffron-50 p-3 text-sm">
                  <b>{t('Worth discussing with a doctor:', 'डॉक्टर से बात करने लायक:')}</b>{' '}
                  {p.flags.map((f) => ({ LONG_CYCLES: t('long cycles', 'लंबे चक्र'), SHORT_CYCLES: t('short cycles', 'छोटे चक्र'), LONG_PERIODS: t('periods over 7 days', '7 दिन से लंबे पीरियड'), MISSED_3_MONTHS: t('no period 3+ months', '3+ महीने से पीरियड नहीं') })[f] ?? f).join(', ')}
                </div>
              )}
              <div className="mt-4 flex w-full gap-2">
                <LinkButton to="/insights" size="sm" variant="secondary" className="flex-1" icon={<LineChart className="size-4" />}>{t('Insights', 'इनसाइट्स')}</LinkButton>
                <LinkButton to="/reports" size="sm" variant="secondary" className="flex-1" icon={<FileText className="size-4" />}>{t('Report', 'रिपोर्ट')}</LinkButton>
              </div>
            </Card>
          )}

          <Card className="p-5">
            <div className="mb-3 font-display text-lg font-bold">{t('Period history', 'पीरियड इतिहास')}</div>
            {cycles.length === 0 && <p className="text-sm text-muted">{t('No periods logged yet. Tap "Period started today" or pick a date on the calendar.', 'अभी कोई पीरियड दर्ज नहीं। "आज पीरियड शुरू हुआ" दबाएँ या कैलेंडर पर तारीख़ चुनें।')}</p>}
            <ul className="divide-y divide-line">
              {cycles.slice(0, 8).map((c, i) => {
                const next = cycles[i - 1];
                const len = next ? Math.round((+new Date(next.startDate) - +new Date(c.startDate)) / 86400000) : null;
                return (
                  <li key={c.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-bold">{fmtDate(c.startDate, lang, { day: 'numeric', month: 'short', year: 'numeric' })} {c.endDate ? `– ${fmtDate(c.endDate, lang)}` : <Badge tone="rose">{t('ongoing', 'जारी')}</Badge>}</div>
                      <div className="text-xs text-muted">
                        {c.flow && `${FLOWS.find((f) => f.id === c.flow)?.[lang] ?? c.flow} · `}
                        {len ? t(`${len}-day cycle`, `${len} दिन का चक्र`) : t('current cycle', 'वर्तमान चक्र')}
                      </div>
                    </div>
                    <button
                      onClick={() => confirm(t('Delete this period entry?', 'यह पीरियड प्रविष्टि हटाएँ?')) && delCycle.mutate(c.id)}
                      className="rounded-full p-2 text-muted hover:bg-red-50 hover:text-red-600"
                      aria-label={t('Delete', 'हटाएँ')}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-display text-lg font-bold">{t('Reminders', 'रिमाइंडर')}</div>
              <Button size="sm" variant="ghost" onClick={() => setRemOpen(true)} icon={<Plus className="size-4" />}>{t('Add', 'जोड़ें')}</Button>
            </div>
            {(remQ.data?.reminders ?? []).length === 0 ? (
              <p className="text-sm text-muted">{t('Set reminders for logging, iron tablets, water or medicines.', 'लॉग करने, आयरन गोली, पानी या दवाओं के लिए रिमाइंडर लगाएँ।')}</p>
            ) : (
              <ul className="space-y-2">
                {remQ.data!.reminders.map((r) => (
                  <li key={r.id} className="flex items-center justify-between rounded-xl bg-cream px-3 py-2">
                    <span className="flex items-center gap-2 text-sm font-semibold"><Bell className="size-4 text-teal-700" />{r.title}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-bold">{r.time}</span>
                      <button onClick={async () => { await api.del(`/track/reminders/${r.id}`); qc.invalidateQueries({ queryKey: ['reminders'] }); }} className="text-muted hover:text-red-600" aria-label="Delete"><Trash2 className="size-4" /></button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <ReminderRunner reminders={remQ.data?.reminders ?? []} />
          </Card>
        </div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? fmtDate(selected, lang, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}>
        {selected && (
          <div className="space-y-2">
            {selected <= today && (
              <Button className="w-full" variant="rose" icon={<PenLine className="size-4" />} onClick={() => nav(`/track/log/${selected}`)}>
                {logMap.get(selected) ? t('Edit symptoms & mood', 'लक्षण और मूड बदलें') : t('Log symptoms & mood', 'लक्षण और मूड दर्ज करें')}
              </Button>
            )}
            {selected <= today && !periodDays.has(selected) && (
              <Button className="w-full" variant="secondary" icon={<Droplet className="size-4 text-rose-500" />} onClick={() => startPeriod.mutate(selected)} loading={startPeriod.isPending}>
                {t('My period started this day', 'इस दिन मेरा पीरियड शुरू हुआ')}
              </Button>
            )}
            {openPeriod && selected <= today && selected >= openPeriod.startDate && (
              <Button className="w-full" variant="secondary" icon={<CircleStop className="size-4" />} onClick={() => endPeriod.mutate(selected)} loading={endPeriod.isPending}>
                {t('My period ended this day', 'इस दिन मेरा पीरियड ख़त्म हुआ')}
              </Button>
            )}
            {selected > today && (
              <p className="rounded-xl bg-sand p-3 text-sm text-muted">
                {predicted.period.has(selected) ? t('Your period may start around this day.', 'इस दिन के आसपास पीरियड शुरू हो सकता है।') : predicted.ov.has(selected) ? t('Estimated ovulation day — your most fertile time.', 'अनुमानित ओव्यूलेशन दिन — सबसे फ़र्टाइल समय।') : predicted.fertile.has(selected) ? t('Part of your estimated fertile window.', 'आपकी अनुमानित फ़र्टाइल विंडो का हिस्सा।') : predicted.pms.has(selected) ? t('PMS days — go easy on yourself.', 'PMS के दिन — ख़ुद के प्रति नरम रहें।') : t('Nothing predicted for this day.', 'इस दिन के लिए कोई अनुमान नहीं।')}
              </p>
            )}
            {logMap.get(selected) && <LogSummary log={logMap.get(selected)!} />}
          </div>
        )}
      </Modal>

      <AddReminder open={remOpen} onClose={() => setRemOpen(false)} />
      {cycles.length === 0 && stage !== 'MENOPAUSE' && (
        <div className="mt-6">
          <Empty icon={<Droplet className="size-6" />} title={t('Start with your last period', 'अपने पिछले पीरियड से शुरू करें')} text={t('Pick the day it started on the calendar. Predictions improve with every cycle you log.', 'कैलेंडर पर शुरू होने का दिन चुनें। हर चक्र दर्ज करने के साथ अनुमान बेहतर होते हैं।')} />
        </div>
      )}
      <p className="mt-6 text-center text-xs text-muted">
        {t('Predictions are estimates and are not a method of contraception.', 'अनुमान केवल अंदाज़ा हैं और गर्भनिरोध का तरीका नहीं हैं।')} <Link to="/learn/fertility" className="font-bold text-teal-700">{t('Learn more', 'और जानें')}</Link>
      </p>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted">{k}</span>
      <span className="font-bold">{v}</span>
    </div>
  );
}

function LogSummary({ log }: { log: DailyLog }) {
  const t = useT();
  const entries = Object.entries(log.symptoms ?? {});
  return (
    <div className="rounded-xl border border-line bg-white p-3 text-sm">
      <div className="mb-1 font-bold">{t('Logged', 'दर्ज')}</div>
      <div className="flex flex-wrap gap-1.5">
        {log.mood && <Badge tone="teal">{t('Mood', 'मूड')} {log.mood}/5</Badge>}
        {log.pain !== null && log.pain !== undefined && <Badge tone="rose">{t('Pain', 'दर्द')} {log.pain}/10</Badge>}
        {log.sleepHours && <Badge>{log.sleepHours}h {t('sleep', 'नींद')}</Badge>}
        {entries.map(([k, v]) => <Badge key={k} tone="violet">{k.replace('_', ' ')} {v}</Badge>)}
      </div>
      {log.journal && <p className="mt-2 italic text-muted">“{log.journal}”</p>}
    </div>
  );
}

function AddReminder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const qc = useQueryClient();
  const [kind, setKind] = useState('LOG');
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('21:00');
  const presets: Record<string, string> = { LOG: t('Log today\'s symptoms', 'आज के लक्षण दर्ज करें'), IRON: t('Take iron tablet', 'आयरन की गोली लें'), WATER: t('Drink water', 'पानी पिएँ'), MEDICINE: t('Take medicine', 'दवा लें'), PERIOD: t('Pack pads — period due soon', 'पैड रखें — पीरियड जल्द') };
  return (
    <Modal open={open} onClose={onClose} title={t('New reminder', 'नया रिमाइंडर')}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {Object.keys(presets).map((k) => (
            <button key={k} onClick={() => { setKind(k); setTitle(presets[k]); }} className={clsx('chip', kind === k && 'chip-on')}>{presets[k]}</button>
          ))}
        </div>
        <Field label={t('Title', 'शीर्षक')}><input className="field" value={title || presets[kind]} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label={t('Time', 'समय')}><input className="field" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
        <p className="text-xs text-muted">{t('Reminders appear as notifications while Vijayaa is open in your browser.', 'विजया ब्राउज़र में खुला होने पर रिमाइंडर सूचना के रूप में दिखते हैं।')}</p>
        <Button
          className="w-full"
          onClick={async () => {
            if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
            await api.post('/track/reminders', { kind, title: title || presets[kind], time, days: [] });
            qc.invalidateQueries({ queryKey: ['reminders'] });
            toast.success(t('Reminder added', 'रिमाइंडर जोड़ा गया'));
            onClose();
          }}
        >
          {t('Save reminder', 'रिमाइंडर सहेजें')}
        </Button>
      </div>
    </Modal>
  );
}

/** Fires browser notifications for reminders while the app is open. */
function ReminderRunner({ reminders }: { reminders: Reminder[] }) {
  useMemo(() => {
    const w = window as unknown as { __vjRem?: number };
    if (w.__vjRem) clearInterval(w.__vjRem);
    w.__vjRem = window.setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const key = `vj_rem_${todayISO()}`;
      const fired: string[] = JSON.parse(localStorage.getItem(key) ?? '[]');
      for (const r of reminders) {
        if (!r.active || r.time !== hhmm || fired.includes(r.id)) continue;
        fired.push(r.id);
        localStorage.setItem(key, JSON.stringify(fired));
        if ('Notification' in window && Notification.permission === 'granted') new Notification('Vijayaa', { body: r.title, icon: '/icon-192.png' });
        else toast.info(`⏰ ${r.title}`);
      }
    }, 30000);
  }, [reminders]);
  return null;
}
