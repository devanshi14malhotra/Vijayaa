import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Share2, AlertTriangle, Trash2, FileText } from 'lucide-react';
import { api, download } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, ErrorNote, Field, Modal, PageHeader, Segmented, Spinner, toast } from '../../components/ui';
import { addDaysISO, fmtDate, todayISO } from '../../lib/constants';
import type { Doctor } from '../../lib/types';

interface Report {
  generatedAt: string;
  range: { from: string; to: string; days: number };
  patient: { name: string; age: number | null; lifeStage: string; conditions: string[]; location: string };
  cycle: { periodsLogged: number; avgCycleLength: number; avgPeriodLength: number; regularity: string; cycleLengths: number[]; lastPeriodStart: string | null; nextPeriodStart: string | null; periods: { start: string; end: string | null; flow: string | null }[] };
  symptoms: { key: string; label: string; avg: number; daysPresent: number; maxSeverity: number }[];
  wellbeing: { moodAvg: number | null; energyAvg: number | null; sleepAvg: number | null; painAvg: number | null; daysLogged: number };
  redFlags: string[];
  insights: { title: string; text: string }[];
  summary: string;
  summaryProvider: string;
}
interface Share { id: string; fromDate: string; toDate: string; createdAt: string; doctor: { id: string; specialization: string; user: { name: string } } }

export default function Reports() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const qc = useQueryClient();
  const [range, setRange] = useState<'30' | '90' | '180'>('90');
  const to = todayISO();
  const from = addDaysISO(to, -(Number(range) - 1));
  const q = useQuery({ queryKey: ['report', from, to], queryFn: () => api.get<{ report: Report }>(`/reports?from=${from}&to=${to}`) });
  const shares = useQuery({ queryKey: ['shares'], queryFn: () => api.get<{ shares: Share[] }>('/reports/shares') });
  const [shareOpen, setShareOpen] = useState(false);
  const [dl, setDl] = useState(false);

  const r = q.data?.report;

  return (
    <div>
      <PageHeader
        eyebrow={t('Health report', 'हेल्थ रिपोर्ट')}
        title={t('Your report for the doctor', 'डॉक्टर के लिए आपकी रिपोर्ट')}
        subtitle={t('A clear summary of your cycles and symptoms — download it as a PDF or share it securely with a Vijayaa doctor.', 'आपके चक्र और लक्षणों का साफ़ सारांश — PDF डाउनलोड करें या विजया डॉक्टर के साथ सुरक्षित रूप से साझा करें।')}
        action={
          <>
            <Segmented value={range} onChange={setRange} options={[{ id: '30', label: t('1 month', '1 महीना') }, { id: '90', label: t('3 months', '3 महीने') }, { id: '180', label: t('6 months', '6 महीने') }]} />
          </>
        }
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <Button
          loading={dl}
          icon={<Download className="size-4" />}
          onClick={async () => {
            setDl(true);
            try {
              await download(`/reports/pdf?from=${from}&to=${to}`, `vijayaa-health-report-${to}.pdf`);
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setDl(false);
            }
          }}
        >
          {t('Download PDF', 'PDF डाउनलोड करें')}
        </Button>
        <Button variant="secondary" icon={<Share2 className="size-4" />} onClick={() => setShareOpen(true)}>
          {t('Share with a doctor', 'डॉक्टर के साथ साझा करें')}
        </Button>
      </div>

      {q.isLoading && <Spinner label={t('Preparing your report…', 'आपकी रिपोर्ट तैयार हो रही है…')} />}
      <ErrorNote error={q.error} />
      {r && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-2 bg-teal-800 px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-display text-2xl font-bold text-white">{r.patient.name}</div>
              <div className="text-sm text-teal-100">
                {r.patient.age ? `${r.patient.age} ${t('yrs', 'वर्ष')} · ` : ''}
                {r.patient.lifeStage}
                {r.patient.conditions.length ? ` · ${r.patient.conditions.join(', ')}` : ''}
              </div>
            </div>
            <div className="text-sm text-teal-100">
              {fmtDate(r.range.from, lang, { day: 'numeric', month: 'short', year: 'numeric' })} – {fmtDate(r.range.to, lang, { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
          </div>
          <div className="space-y-6 p-6">
            <section>
              <h2 className="mb-2 text-xl font-bold">{t('Summary', 'सारांश')}</h2>
              <p className="text-ink/90">{r.summary}</p>
              <p className="mt-1 text-xs text-muted">{r.summaryProvider === 'rules' ? t('Auto-generated from your data.', 'आपके डेटा से स्वतः बना।') : t('AI-assisted summary of your data.', 'आपके डेटा का AI-सहायित सारांश।')}</p>
            </section>
            {r.redFlags.length > 0 && (
              <section className="rounded-2xl border border-red-200 bg-red-50 p-4">
                <div className="mb-2 flex items-center gap-2 font-bold text-red-800"><AlertTriangle className="size-4" /> {t('Points to discuss with your doctor', 'डॉक्टर से बात करने लायक बातें')}</div>
                <ul className="list-disc space-y-1 pl-5 text-sm text-red-900">
                  {r.redFlags.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </section>
            )}
            <section className="grid gap-3 sm:grid-cols-4">
              {[
                [t('Periods logged', 'दर्ज पीरियड'), r.cycle.periodsLogged],
                [t('Avg cycle', 'औसत चक्र'), `${r.cycle.avgCycleLength} ${t('days', 'दिन')}`],
                [t('Avg period', 'औसत पीरियड'), `${r.cycle.avgPeriodLength} ${t('days', 'दिन')}`],
                [t('Days logged', 'दर्ज दिन'), r.wellbeing.daysLogged],
              ].map(([k, v]) => (
                <div key={String(k)} className="rounded-xl bg-cream p-3">
                  <div className="text-xs font-semibold text-muted">{k}</div>
                  <div className="text-lg font-extrabold">{v}</div>
                </div>
              ))}
            </section>
            <section>
              <h2 className="mb-2 text-xl font-bold">{t('Symptoms', 'लक्षण')}</h2>
              {r.symptoms.length === 0 ? (
                <p className="text-sm text-muted">{t('No symptoms logged in this period.', 'इस अवधि में कोई लक्षण दर्ज नहीं।')}</p>
              ) : (
                <div className="space-y-2">
                  {r.symptoms.slice(0, 10).map((s) => (
                    <div key={s.key} className="grid grid-cols-[130px_1fr_auto] items-center gap-3 text-sm">
                      <span className="font-semibold">{s.label}</span>
                      <div className="h-2.5 overflow-hidden rounded-full bg-sand">
                        <div className="h-full rounded-full" style={{ width: `${(s.avg / 5) * 100}%`, background: s.avg >= 3.5 ? '#B91C1C' : s.avg >= 2 ? '#C97A12' : '#137269' }} />
                      </div>
                      <span className="text-xs text-muted">{s.avg} · {s.daysPresent} {t('days', 'दिन')}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="grid gap-3 sm:grid-cols-4">
              {[
                [t('Mood', 'मूड'), r.wellbeing.moodAvg !== null ? `${r.wellbeing.moodAvg}/5` : '—'],
                [t('Energy', 'ऊर्जा'), r.wellbeing.energyAvg !== null ? `${r.wellbeing.energyAvg}/5` : '—'],
                [t('Sleep', 'नींद'), r.wellbeing.sleepAvg !== null ? `${r.wellbeing.sleepAvg} h` : '—'],
                [t('Pain', 'दर्द'), r.wellbeing.painAvg !== null ? `${r.wellbeing.painAvg}/10` : '—'],
              ].map(([k, v]) => (
                <div key={String(k)} className="rounded-xl border border-line p-3">
                  <div className="text-xs font-semibold text-muted">{t('Avg', 'औसत')} {k}</div>
                  <div className="text-lg font-extrabold">{v}</div>
                </div>
              ))}
            </section>
            {r.insights.length > 0 && (
              <section>
                <h2 className="mb-2 text-xl font-bold">{t('Patterns noticed', 'देखे गए पैटर्न')}</h2>
                <ul className="space-y-2 text-sm">
                  {r.insights.map((i) => (
                    <li key={i.title}><b>{i.title}:</b> {i.text}</li>
                  ))}
                </ul>
              </section>
            )}
            <p className="text-xs text-muted">{t('This report is generated from self-tracked data and is not a diagnosis.', 'यह रिपोर्ट स्वयं दर्ज डेटा से बनी है और निदान नहीं है।')}</p>
          </div>
        </Card>
      )}

      <Card className="mt-6 p-5">
        <div className="mb-3 font-display text-lg font-bold">{t('Shared with doctors', 'डॉक्टरों के साथ साझा')}</div>
        {(shares.data?.shares ?? []).length === 0 ? (
          <p className="text-sm text-muted">{t('You haven\'t shared a report yet. Only doctors you choose can see it, and you can revoke access anytime.', 'आपने अभी कोई रिपोर्ट साझा नहीं की। केवल आपके चुने डॉक्टर इसे देख सकते हैं, और आप कभी भी पहुँच हटा सकती हैं।')}</p>
        ) : (
          <ul className="divide-y divide-line">
            {shares.data!.shares.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-bold">{s.doctor.user.name} <Badge tone="teal">{s.doctor.specialization}</Badge></div>
                  <div className="text-xs text-muted">{fmtDate(s.fromDate, lang)} – {fmtDate(s.toDate, lang)} · {t('shared', 'साझा')} {fmtDate(s.createdAt, lang)}</div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<Trash2 className="size-4" />}
                  onClick={async () => {
                    await api.del(`/reports/shares/${s.id}`);
                    qc.invalidateQueries({ queryKey: ['shares'] });
                    toast.success(t('Access revoked', 'पहुँच हटाई गई'));
                  }}
                >
                  {t('Revoke', 'हटाएँ')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} from={from} to={to} />
    </div>
  );
}

function ShareModal({ open, onClose, from, to }: { open: boolean; onClose: () => void; from: string; to: string }) {
  const t = useT();
  const qc = useQueryClient();
  const docs = useQuery({ queryKey: ['doctors-all'], queryFn: () => api.get<{ doctors: Doctor[] }>('/care/doctors'), enabled: open });
  const [doctorId, setDoctorId] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={onClose} title={t('Share your report', 'अपनी रिपोर्ट साझा करें')}>
      <div className="space-y-4">
        <Field label={t('Doctor', 'डॉक्टर')}>
          <select className="field" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
            <option value="">{t('Choose a doctor…', 'डॉक्टर चुनें…')}</option>
            {docs.data?.doctors.map((d) => (
              <option key={d.id} value={d.id}>{d.user.name} — {d.specialization}, {d.city}</option>
            ))}
          </select>
        </Field>
        <Field label={t('Note for the doctor (optional)', 'डॉक्टर के लिए नोट (वैकल्पिक)')}>
          <textarea className="field" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
        </Field>
        <div className="flex items-start gap-2 rounded-xl bg-teal-50 p-3 text-sm">
          <FileText className="mt-0.5 size-4 shrink-0 text-teal-700" />
          {t('The doctor will see your cycle and symptom summary for the selected period. Your journal text is never shared.', 'डॉक्टर चुनी गई अवधि के लिए आपके चक्र और लक्षणों का सारांश देखेंगे। आपकी डायरी कभी साझा नहीं होती।')}
        </div>
        <Button
          className="w-full"
          disabled={!doctorId}
          loading={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await api.post('/reports/share', { doctorId, from, to, note: note || undefined });
              qc.invalidateQueries({ queryKey: ['shares'] });
              toast.success(t('Report shared securely', 'रिपोर्ट सुरक्षित रूप से साझा हुई'));
              onClose();
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {t('Share report', 'रिपोर्ट साझा करें')}
        </Button>
      </div>
    </Modal>
  );
}
