import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BadgeCheck, Star, MapPin, Languages, Video, Phone, Building2, CalendarCheck, GraduationCap } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Avatar, Badge, Button, Card, ErrorNote, Field, Modal, SampleTag, Spinner, toast } from '../../components/ui';
import { SPECIALIZATIONS, fmtDate, fmtDateTime } from '../../lib/constants';
import type { Doctor } from '../../lib/types';

export default function DoctorDetail() {
  const t = useT();
  const { lang, user } = useApp();
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['doctor', id], queryFn: () => api.get<{ doctor: Doctor }>(`/care/doctors/${id}`) });
  const [slot, setSlot] = useState<{ id: string; startsAt: string } | null>(null);
  const [mode, setMode] = useState<'VIDEO' | 'PHONE' | 'IN_PERSON'>('VIDEO');
  const [reason, setReason] = useState('');
  const [share, setShare] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const byDay = useMemo(() => {
    const m = new Map<string, { id: string; startsAt: string }[]>();
    for (const s of q.data?.doctor.slots ?? []) {
      const d = new Date(s.startsAt);
      const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    return [...m.values()];
  }, [q.data]);
  const [dayIdx, setDayIdx] = useState(0);

  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const d = q.data!.doctor;

  async function book() {
    if (!slot) return;
    setBusy(true);
    setError(null);
    try {
      await api.post('/care/appointments', { slotId: slot.id, mode, reason, shareReport: share && user?.role === 'USER' });
      qc.invalidateQueries({ queryKey: ['appointments'] });
      qc.invalidateQueries({ queryKey: ['doctor', id] });
      toast.success(t('Appointment confirmed! 🎉', 'अपॉइंटमेंट पक्का! 🎉'));
      nav('/appointments');
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/doctors" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700"><ArrowLeft className="size-4" /> {t('All doctors', 'सभी डॉक्टर')}</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <Avatar name={d.user.name} color={d.user.avatarColor} size={72} />
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">{d.user.name} <BadgeCheck className="size-5 text-teal-600" /></h1>
              <div className="font-semibold text-teal-700">{SPECIALIZATIONS[d.specialization]?.[lang] ?? d.specialization}</div>
              <div className="mt-1 flex items-center gap-2 text-sm">
                <span className="inline-flex items-center gap-0.5 font-bold text-saffron-600"><Star className="size-4 fill-current" />{d.rating}</span>
                <SampleTag show={d.isSample} />
              </div>
            </div>
          </div>
          <p className="mt-5 text-ink/90">{d.bio}</p>
          <div className="mt-5 space-y-2.5 text-sm">
            <div className="flex gap-2"><GraduationCap className="size-4 shrink-0 text-muted" />{d.qualifications} · {d.experienceYrs} {t('years experience', 'वर्ष अनुभव')}</div>
            <div className="flex gap-2"><Building2 className="size-4 shrink-0 text-muted" />{d.clinicName}</div>
            <div className="flex gap-2"><MapPin className="size-4 shrink-0 text-muted" />{d.address}, {d.city}, {d.state}</div>
            <div className="flex gap-2"><Languages className="size-4 shrink-0 text-muted" />{d.languages.join(', ')}</div>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-2xl bg-cream p-4">
            <span className="text-sm font-semibold text-muted">{t('Consultation fee', 'परामर्श शुल्क')}</span>
            <span className="text-xl font-extrabold">{d.effectiveFee === 0 ? <span className="text-teal-700">{t('Free', 'मुफ़्त')}</span> : `₹${d.effectiveFee}`}</span>
          </div>
          {d.freeForRural && d.fee > 0 && d.effectiveFee > 0 && <p className="mt-2 text-xs text-muted">{t('Free for users in rural areas.', 'ग्रामीण क्षेत्रों के उपयोगकर्ताओं के लिए मुफ़्त।')}</p>}
          <p className="mt-3 text-xs text-muted">{t('Payment is settled directly with the doctor/clinic. Vijayaa does not charge any booking fee.', 'भुगतान सीधे डॉक्टर/क्लिनिक से होता है। विजया कोई बुकिंग शुल्क नहीं लेता।')}</p>
        </Card>

        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-2xl font-bold"><CalendarCheck className="size-6 text-teal-700" />{t('Book a slot', 'स्लॉट बुक करें')}</h2>
          {byDay.length === 0 ? (
            <p className="mt-4 text-muted">{t('No open slots in the next 2 weeks. Please check back soon or try another doctor.', 'अगले 2 हफ़्ते में कोई स्लॉट नहीं। जल्द दोबारा देखें या दूसरा डॉक्टर चुनें।')}</p>
          ) : (
            <>
              <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
                {byDay.map((slots, i) => (
                  <button key={i} onClick={() => { setDayIdx(i); setSlot(null); }} className={clsx('shrink-0 rounded-2xl border px-4 py-2.5 text-center transition', dayIdx === i ? 'border-teal-700 bg-teal-700 text-white' : 'border-line bg-white hover:border-teal-200')}>
                    <div className="text-xs font-bold uppercase">{fmtDate(slots[0].startsAt, lang, { weekday: 'short' })}</div>
                    <div className="text-lg font-extrabold">{new Date(slots[0].startsAt).getDate()}</div>
                    <div className="text-[11px] opacity-80">{slots.length} {t('slots', 'स्लॉट')}</div>
                  </button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {(byDay[dayIdx] ?? []).map((s) => (
                  <button key={s.id} onClick={() => setSlot(s)} className={clsx('rounded-xl border py-2 text-sm font-bold transition', slot?.id === s.id ? 'border-rose-500 bg-rose-500 text-white' : 'border-line bg-white hover:border-rose-200')}>
                    {new Date(s.startsAt).toLocaleTimeString(lang === 'hi' ? 'hi-IN' : 'en-IN', { hour: 'numeric', minute: '2-digit' })}
                  </button>
                ))}
              </div>
              <Button className="mt-5 w-full" size="lg" disabled={!slot} onClick={() => (user ? undefined : nav(`/login?next=/doctors/${id}`))}>
                {slot ? t(`Continue — ${fmtDateTime(slot.startsAt, lang)}`, `आगे — ${fmtDateTime(slot.startsAt, lang)}`) : t('Choose a time', 'समय चुनें')}
              </Button>
            </>
          )}
        </Card>
      </div>

      <Modal open={!!slot && !!user} onClose={() => setSlot(null)} title={t('Confirm your consult', 'परामर्श पक्का करें')}>
        {slot && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-cream p-4">
              <div className="font-bold">{d.user.name}</div>
              <div className="text-sm text-muted">{fmtDateTime(slot.startsAt, lang)} · 20 {t('min', 'मिनट')}</div>
            </div>
            <div>
              <span className="label">{t('How would you like to consult?', 'आप कैसे परामर्श लेना चाहेंगी?')}</span>
              <div className="grid grid-cols-3 gap-2">
                {([
                  ['VIDEO', <Video key="v" className="size-4" />, t('Video', 'वीडियो')],
                  ['PHONE', <Phone key="p" className="size-4" />, t('Phone', 'फ़ोन')],
                  ['IN_PERSON', <Building2 key="i" className="size-4" />, t('In person', 'आमने-सामने')],
                ] as const).map(([m, icon, label]) => (
                  <button key={m} disabled={m === 'VIDEO' && !d.teleconsult} onClick={() => setMode(m)} className={clsx('flex flex-col items-center gap-1 rounded-xl border p-3 text-sm font-bold disabled:opacity-40', mode === m ? 'border-teal-700 bg-teal-50 text-teal-800' : 'border-line')}>
                    {icon}
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <Field label={t('What would you like to discuss?', 'आप किस बारे में बात करना चाहती हैं?')}>
              <textarea className="field" rows={3} required minLength={5} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('e.g. irregular periods for 4 months, acne', 'जैसे 4 महीने से अनियमित पीरियड, मुँहासे')} />
            </Field>
            {user?.role === 'USER' && (
              <label className="flex items-start gap-3 rounded-xl bg-teal-50 p-3 text-sm">
                <input type="checkbox" className="mt-0.5 size-4 accent-teal-700" checked={share} onChange={(e) => setShare(e.target.checked)} />
                <span>{t('Share my last 3 months of cycle & symptom data with this doctor (recommended). You can revoke it anytime.', 'पिछले 3 महीने का चक्र और लक्षण डेटा इस डॉक्टर के साथ साझा करें (सुझाया गया)। कभी भी हटा सकती हैं।')}</span>
              </label>
            )}
            <ErrorNote error={error} />
            <Button className="w-full" size="lg" variant="rose" loading={busy} disabled={reason.trim().length < 5} onClick={book}>
              {t('Confirm booking', 'बुकिंग पक्की करें')}
            </Button>
            <p className="text-center text-xs text-muted">{mode === 'VIDEO' ? t('You\'ll join a secure video room from your Appointments page at the scheduled time.', 'तय समय पर आप अपॉइंटमेंट पेज से सुरक्षित वीडियो रूम में जुड़ेंगी।') : <Badge>{t('The doctor will contact you', 'डॉक्टर आपसे संपर्क करेंगे')}</Badge>}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
