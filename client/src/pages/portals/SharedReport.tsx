import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Download, AlertTriangle, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api, download } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Button, Card, ErrorNote, Spinner, toast } from '../../components/ui';
import { fmtDate } from '../../lib/constants';

interface R {
  range: { from: string; to: string; days: number };
  patient: { name: string; age: number | null; lifeStage: string; conditions: string[]; location: string };
  cycle: { periodsLogged: number; avgCycleLength: number; avgPeriodLength: number; regularity: string; cycleLengths: number[]; periods: { start: string; end: string | null; flow: string | null }[] };
  symptoms: { key: string; label: string; avg: number; daysPresent: number; maxSeverity: number }[];
  wellbeing: { moodAvg: number | null; energyAvg: number | null; sleepAvg: number | null; painAvg: number | null; daysLogged: number };
  redFlags: string[];
  insights: { title: string; text: string }[];
  summary: string;
}

export default function SharedReport() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const { id } = useParams();
  const nav = useNavigate();
  const q = useQuery({ queryKey: ['shared-report', id], queryFn: () => api.get<{ report: R; share: { note: string | null; userId: string } }>(`/reports/received/${id}`) });
  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const { report: r, share } = q.data!;
  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/doctor" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700"><ArrowLeft className="size-4" /> {t('Doctor portal', 'डॉक्टर पोर्टल')}</Link>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{r.patient.name}</h1>
          <p className="text-muted">{r.patient.age ? `${r.patient.age} ${t('yrs', 'वर्ष')} · ` : ''}{r.patient.lifeStage}{r.patient.conditions.length ? ` · ${r.patient.conditions.join(', ')}` : ''} · {r.patient.location}</p>
          <p className="text-sm text-muted">{fmtDate(r.range.from, lang, { day: 'numeric', month: 'short', year: 'numeric' })} – {fmtDate(r.range.to, lang, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={<MessageSquare className="size-4" />} onClick={async () => {
            try {
              const c = await api.post<{ conversationId: string }>('/messages/start', { userId: share.userId });
              nav(`/messages/${c.conversationId}`);
            } catch (e) { toast.error((e as Error).message); }
          }}>{t('Message patient', 'मरीज़ को संदेश')}</Button>
          <Button icon={<Download className="size-4" />} onClick={() => download(`/reports/received/${id}/pdf`, `vijayaa-report-${r.patient.name}.pdf`).catch((e) => toast.error(e.message))}>PDF</Button>
        </div>
      </div>
      {share.note && <Card className="mb-4 bg-saffron-50/60 p-4 text-sm"><b>{t('Patient note:', 'मरीज़ का नोट:')}</b> {share.note}</Card>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-2 text-xl font-bold">{t('Summary', 'सारांश')}</h2>
          <p className="text-sm">{r.summary}</p>
          {r.redFlags.length > 0 && (
            <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">
              <div className="mb-1 flex items-center gap-1.5 font-bold"><AlertTriangle className="size-4" />{t('Flags', 'संकेत')}</div>
              <ul className="list-disc pl-5">{r.redFlags.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="mb-2 text-xl font-bold">{t('Cycle', 'चक्र')}</h2>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-muted">{t('Periods logged', 'दर्ज पीरियड')}</dt><dd className="font-bold">{r.cycle.periodsLogged}</dd>
            <dt className="text-muted">{t('Avg cycle', 'औसत चक्र')}</dt><dd className="font-bold">{r.cycle.avgCycleLength} d</dd>
            <dt className="text-muted">{t('Avg period', 'औसत पीरियड')}</dt><dd className="font-bold">{r.cycle.avgPeriodLength} d</dd>
            <dt className="text-muted">{t('Regularity', 'नियमितता')}</dt><dd className="font-bold">{r.cycle.regularity.replace(/_/g, ' ')}</dd>
            <dt className="text-muted">{t('Recent lengths', 'हाल की लंबाई')}</dt><dd className="font-bold">{r.cycle.cycleLengths.join(', ') || '—'}</dd>
          </dl>
          <ul className="mt-3 space-y-1 text-sm">{r.cycle.periods.map((p) => <li key={p.start}>• {p.start} → {p.end ?? '…'} {p.flow ? `(${p.flow.toLowerCase()})` : ''}</li>)}</ul>
        </Card>
        <Card className="p-5">
          <h2 className="mb-2 text-xl font-bold">{t('Symptoms (avg 0–5)', 'लक्षण (औसत 0–5)')}</h2>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-muted"><tr><th className="py-1">{t('Symptom', 'लक्षण')}</th><th>{t('Avg', 'औसत')}</th><th>{t('Days', 'दिन')}</th><th>{t('Max', 'अधिकतम')}</th></tr></thead>
            <tbody>{r.symptoms.map((s) => <tr key={s.key} className="border-t border-line"><td className="py-1.5">{s.label}</td><td className="font-bold">{s.avg}</td><td>{s.daysPresent}</td><td>{s.maxSeverity}</td></tr>)}</tbody>
          </table>
        </Card>
        <Card className="p-5">
          <h2 className="mb-2 text-xl font-bold">{t('Wellbeing', 'स्वास्थ्य')}</h2>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-muted">{t('Days logged', 'दर्ज दिन')}</dt><dd className="font-bold">{r.wellbeing.daysLogged}</dd>
            <dt className="text-muted">{t('Mood', 'मूड')}</dt><dd className="font-bold">{r.wellbeing.moodAvg ?? '—'}/5</dd>
            <dt className="text-muted">{t('Energy', 'ऊर्जा')}</dt><dd className="font-bold">{r.wellbeing.energyAvg ?? '—'}/5</dd>
            <dt className="text-muted">{t('Sleep', 'नींद')}</dt><dd className="font-bold">{r.wellbeing.sleepAvg ?? '—'} h</dd>
            <dt className="text-muted">{t('Pain', 'दर्द')}</dt><dd className="font-bold">{r.wellbeing.painAvg ?? '—'}/10</dd>
          </dl>
          {r.insights.length > 0 && <ul className="mt-3 space-y-1.5 text-sm">{r.insights.map((i) => <li key={i.title}><b>{i.title}:</b> {i.text}</li>)}</ul>}
        </Card>
      </div>
    </div>
  );
}
