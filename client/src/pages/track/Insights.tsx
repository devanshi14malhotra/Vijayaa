import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, AreaChart, Area, Legend } from 'recharts';
import { Sparkles, Flame, Moon, Smile, Zap, Activity, Table2, FileText } from 'lucide-react';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Button, Card, Empty, LinkButton, PageHeader, Segmented, Spinner, Stat, Badge } from '../../components/ui';
import { PHASE_INFO, SYMPTOM_LABELS, fmtDate } from '../../lib/constants';
import type { InsightsResponse } from '../../lib/types';

// Validated (scripts/validate_palette.js): rose / blue / amber pass CVD separation on white.
const C = { mood: '#DB2777', energy: '#2563EB', sleep: '#C97A12', burden: '#137269', bar: '#137269', barAlt: '#DB2777', grid: '#EFE6DA', axis: '#8A7F75' };

const axisProps = { tick: { fill: C.axis, fontSize: 12 }, axisLine: false, tickLine: false } as const;

function ChartTip({ active, payload, label, lang }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string; lang: 'en' | 'hi' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-lift">
      <div className="mb-1 font-bold">{label && label.length === 10 ? fmtDate(label, lang, { weekday: 'short', day: 'numeric', month: 'short' }) : label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted">{p.name}</span>
          <span className="ml-auto font-bold text-ink">{p.value ?? '—'}</span>
        </div>
      ))}
    </div>
  );
}

export default function Insights() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const [win, setWin] = useState<'7' | '30' | '90'>('30');
  const [table, setTable] = useState(false);
  const q = useQuery({ queryKey: ['insights', Number(win)], queryFn: () => api.get<InsightsResponse>(`/track/insights?window=${win}`) });
  const summary = useQuery({ queryKey: ['insights-summary'], queryFn: () => api.get<{ text: string | null; provider: string }>('/track/insights/summary'), enabled: false });

  if (q.isLoading) return <Spinner />;
  const d = q.data;
  if (!d) return null;

  const tick = (v: string) => fmtDate(v, lang, { day: 'numeric', month: 'short' });
  const symptomBars = Object.entries(d.averages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k, v]) => ({ name: SYMPTOM_LABELS[k]?.[lang] ?? k, avg: v }));
  const phaseBars = (['menstrual', 'follicular', 'ovulation', 'luteal'] as const).filter((p) => d.phaseAverages[p] !== undefined).map((p) => ({ name: PHASE_INFO[p][lang], burden: d.phaseAverages[p] }));
  const L = { mood: t('Mood', 'मूड'), energy: t('Energy', 'ऊर्जा'), sleep: t('Sleep (h)', 'नींद (घंटे)'), burden: t('Symptom load', 'लक्षण भार') };

  return (
    <div>
      <PageHeader
        eyebrow={t('Insights', 'इनसाइट्स')}
        title={t('Your patterns', 'आपके पैटर्न')}
        subtitle={t('Computed from what you log. The more consistently you check in, the sharper these get.', 'आप जो दर्ज करती हैं उससे गणना। जितना नियमित दर्ज करेंगी, उतने सटीक होंगे।')}
        action={
          <>
            <Segmented value={win} onChange={setWin} options={[{ id: '7', label: t('7 days', '7 दिन') }, { id: '30', label: t('30 days', '30 दिन') }, { id: '90', label: t('3 months', '3 महीने') }]} />
            <LinkButton to="/reports" variant="secondary" size="sm" icon={<FileText className="size-4" />}>{t('Health report', 'हेल्थ रिपोर्ट')}</LinkButton>
          </>
        }
      />

      {d.totalLogs === 0 ? (
        <Empty icon={<Activity className="size-6" />} title={t('No logs yet', 'अभी कोई लॉग नहीं')} text={t('Check in for a few days to see your trends here.', 'यहाँ अपने रुझान देखने के लिए कुछ दिन अपना हाल दर्ज करें।')} action={<LinkButton to="/track/log">{t('Log today', 'आज दर्ज करें')}</LinkButton>} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Stat label={t('Logging streak', 'लगातार दिन')} value={`${d.streak} ${t('days', 'दिन')}`} icon={<Flame className="size-5" />} tone="saffron" />
            <Stat label={t('Avg mood', 'औसत मूड')} value={d.moodAvg !== null ? `${d.moodAvg}/5` : '—'} icon={<Smile className="size-5" />} tone="rose" />
            <Stat label={t('Avg energy', 'औसत ऊर्जा')} value={d.energyAvg !== null ? `${d.energyAvg}/5` : '—'} icon={<Zap className="size-5" />} tone="violet" />
            <Stat label={t('Avg sleep', 'औसत नींद')} value={d.sleepAvg !== null ? `${d.sleepAvg}h` : '—'} icon={<Moon className="size-5" />} tone="teal" />
            <Stat
              label={t('Symptom severity', 'लक्षण गंभीरता')}
              value={{ none: t('None', 'नहीं'), mild: t('Mild', 'हल्की'), moderate: t('Moderate', 'मध्यम'), high: t('High', 'ज़्यादा') }[d.severity]}
              hint={d.burdenChangePct !== null ? `${d.burdenChangePct > 0 ? '▲' : '▼'} ${Math.abs(d.burdenChangePct)}% ${t('vs previous', 'पिछली बार से')}` : undefined}
              icon={<Activity className="size-5" />}
              tone="rose"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {d.insights.map((i) => (
              <Card key={i.title} className={`p-4 ${i.tone === 'warning' ? 'border-saffron-300 bg-saffron-50/60' : i.tone === 'positive' ? 'bg-teal-50/60' : ''}`}>
                <div className="font-bold">{i.title}</div>
                <p className="mt-1 text-sm text-ink/80">{i.text}</p>
              </Card>
            ))}
            <Card className="p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold"><Sparkles className="size-4 text-saffron-600" /> {t('Sakhi\'s summary', 'सखी का सारांश')}</div>
                {!summary.data && <Button size="sm" variant="secondary" loading={summary.isFetching} onClick={() => summary.refetch()}>{t('Generate', 'बनाएँ')}</Button>}
              </div>
              {summary.data?.text && <p className="mt-2 text-sm">{summary.data.text}</p>}
              {!summary.data && <p className="mt-1 text-sm text-muted">{t('A short, friendly summary of your recent patterns.', 'आपके हाल के पैटर्न का छोटा, दोस्ताना सारांश।')}</p>}
            </Card>
          </div>

          <Card className="p-5">
            <div className="mb-1 font-display text-lg font-bold">{L.burden}</div>
            <p className="mb-3 text-sm text-muted">{t('Sum of all symptom intensities each day.', 'हर दिन सभी लक्षणों की तीव्रता का योग।')}</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={d.series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={C.burden} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={C.burden} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={C.grid} vertical={false} />
                  <XAxis dataKey="date" tickFormatter={tick} minTickGap={24} {...axisProps} />
                  <YAxis allowDecimals={false} {...axisProps} />
                  <Tooltip content={<ChartTip lang={lang} />} />
                  <Area type="monotone" dataKey="burden" name={L.burden} stroke={C.burden} strokeWidth={2} fill="url(#bg)" activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <div className="mb-3 font-display text-lg font-bold">{t('Mood & energy', 'मूड और ऊर्जा')}</div>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={d.series} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid stroke={C.grid} vertical={false} />
                    <XAxis dataKey="date" tickFormatter={tick} minTickGap={24} {...axisProps} />
                    <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} {...axisProps} />
                    <Tooltip content={<ChartTip lang={lang} />} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#2B2622' }} />
                    <Line type="monotone" dataKey="mood" name={L.mood} stroke={C.mood} strokeWidth={2} dot={false} connectNulls activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} />
                    <Line type="monotone" dataKey="energy" name={L.energy} stroke={C.energy} strokeWidth={2} dot={false} connectNulls strokeDasharray="5 3" activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="p-5">
              <div className="mb-3 font-display text-lg font-bold">{L.sleep}</div>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={d.series} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid stroke={C.grid} vertical={false} />
                    <XAxis dataKey="date" tickFormatter={tick} minTickGap={24} {...axisProps} />
                    <YAxis domain={[0, 10]} {...axisProps} />
                    <Tooltip content={<ChartTip lang={lang} />} cursor={{ fill: '#F6ECDF' }} />
                    <Bar dataKey="sleep" name={L.sleep} fill={C.sleep} radius={[4, 4, 0, 0]} maxBarSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <div className="mb-3 font-display text-lg font-bold">{t('Average intensity by symptom', 'लक्षण अनुसार औसत तीव्रता')}</div>
              {symptomBars.length === 0 ? (
                <p className="text-sm text-muted">{t('No symptoms in this period 🌼', 'इस अवधि में कोई लक्षण नहीं 🌼')}</p>
              ) : (
                <div style={{ height: Math.max(160, symptomBars.length * 36) }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={symptomBars} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }}>
                      <CartesianGrid stroke={C.grid} horizontal={false} />
                      <XAxis type="number" domain={[0, 5]} {...axisProps} />
                      <YAxis type="category" dataKey="name" width={110} {...axisProps} />
                      <Tooltip content={<ChartTip lang={lang} />} cursor={{ fill: '#F6ECDF' }} />
                      <Bar dataKey="avg" name={t('Avg (0–5)', 'औसत (0–5)')} fill={C.barAlt} radius={[0, 4, 4, 0]} maxBarSize={18} label={{ position: 'right', fill: '#2B2622', fontSize: 12 }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
            <Card className="p-5">
              <div className="mb-1 font-display text-lg font-bold">{t('Symptoms across your cycle', 'चक्र में लक्षण')}</div>
              <p className="mb-3 text-sm text-muted">{t('Average daily symptom load in each phase.', 'हर चरण में औसत दैनिक लक्षण भार।')}</p>
              {phaseBars.length < 2 ? (
                <p className="text-sm text-muted">{t('Log a full cycle to compare phases.', 'चरणों की तुलना के लिए पूरा चक्र दर्ज करें।')}</p>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={phaseBars} margin={{ top: 16, right: 8, left: -24, bottom: 0 }}>
                      <CartesianGrid stroke={C.grid} vertical={false} />
                      <XAxis dataKey="name" {...axisProps} />
                      <YAxis {...axisProps} />
                      <Tooltip content={<ChartTip lang={lang} />} cursor={{ fill: '#F6ECDF' }} />
                      <Bar dataKey="burden" name={L.burden} fill={C.bar} radius={[4, 4, 0, 0]} maxBarSize={48} label={{ position: 'top', fill: '#2B2622', fontSize: 12 }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="font-display text-lg font-bold">{t('Data table', 'डेटा तालिका')}</div>
              <Button size="sm" variant="ghost" onClick={() => setTable((x) => !x)} icon={<Table2 className="size-4" />}>{table ? t('Hide', 'छिपाएँ') : t('Show', 'दिखाएँ')}</Button>
            </div>
            {table && (
              <div className="mt-3 max-h-96 overflow-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-white text-left text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="py-2">{t('Date', 'तारीख़')}</th>
                      <th>{L.mood}</th>
                      <th>{L.energy}</th>
                      <th>{L.sleep}</th>
                      <th>{t('Pain', 'दर्द')}</th>
                      <th>{L.burden}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...d.series].reverse().map((r) => (
                      <tr key={r.date} className="border-t border-line">
                        <td className="py-1.5 font-semibold">{fmtDate(r.date, lang, { day: 'numeric', month: 'short' })}</td>
                        <td>{r.mood ?? '—'}</td>
                        <td>{r.energy ?? '—'}</td>
                        <td>{r.sleep ?? '—'}</td>
                        <td>{r.pain ?? '—'}</td>
                        <td><Badge tone={r.burden >= 12 ? 'red' : r.burden >= 6 ? 'saffron' : 'teal'}>{r.burden}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
