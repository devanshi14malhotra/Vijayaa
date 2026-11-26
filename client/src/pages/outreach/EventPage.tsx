import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, MapPin, CalendarClock, Users, Package, CheckCircle2, Navigation, Share2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, ErrorNote, Field, Modal, SampleTag, Spinner, toast } from '../../components/ui';
import { EVENT_TYPES, fmtDateTime } from '../../lib/constants';
import { directionsUrl } from '../../components/MapView';

interface EventDetail {
  id: string; title: string; description: string; type: string; startsAt: string; venue: string; district: string; state: string; lat: number; lng: number; capacity: number; padsTarget: number; padsDistributed: number; peopleReached: number; completed: boolean; isSample: boolean;
  creator: { id: string; name: string; role: string }; signups?: { id: string; name: string; asRole: string }[]; signupCount: number; signedUp: boolean; isOrganiser: boolean;
}

export default function EventPage() {
  const t = useT();
  const { lang, user } = useApp();
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['event', id], queryFn: () => api.get<{ event: EventDetail }>(`/outreach/events/${id}`) });
  const [asRole, setAsRole] = useState<'ATTENDEE' | 'VOLUNTEER'>(user?.role === 'VOLUNTEER' ? 'VOLUNTEER' : 'ATTENDEE');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [pads, setPads] = useState(0);
  const [people, setPeople] = useState(0);

  if (q.isLoading) return <Spinner />;
  if (q.error) return <ErrorNote error={q.error} />;
  const e = q.data!.event;
  const pct = e.padsTarget ? Math.min(100, Math.round((e.padsDistributed / e.padsTarget) * 100)) : 0;

  async function toggle() {
    if (!user) return nav(`/login?next=/outreach/events/${id}`);
    setBusy(true);
    try {
      const r = await api.post<{ signedUp: boolean }>(`/outreach/events/${id}/signup`, { asRole });
      toast.success(r.signedUp ? t('You\'re in! See you there 🌸', 'आप शामिल हैं! वहाँ मिलते हैं 🌸') : t('Sign-up cancelled', 'साइन-अप रद्द'));
      qc.invalidateQueries({ queryKey: ['event', id] });
      qc.invalidateQueries({ queryKey: ['events'] });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/outreach" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700"><ArrowLeft className="size-4" /> {t('All events', 'सभी कार्यक्रम')}</Link>
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-rose-500 to-saffron-500 p-6 text-white">
          <div className="flex items-center gap-2">
            <Badge className="!bg-white/20 !text-white">{EVENT_TYPES[e.type]?.emoji} {EVENT_TYPES[e.type]?.[lang]}</Badge>
            {e.completed && <Badge className="!bg-white !text-teal-700"><CheckCircle2 className="size-3" />{t('Completed', 'पूरा हुआ')}</Badge>}
            <SampleTag show={e.isSample} />
          </div>
          <h1 className="mt-3 text-3xl font-bold text-white">{e.title}</h1>
          <p className="mt-1 text-sm text-rose-50">{t('Organised by', 'आयोजक:')} {e.creator.name}</p>
        </div>
        <div className="space-y-5 p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex gap-3 rounded-2xl bg-cream p-4"><CalendarClock className="size-5 text-teal-700" /><div><div className="text-xs font-semibold text-muted">{t('When', 'कब')}</div><div className="font-bold">{fmtDateTime(e.startsAt, lang)}</div></div></div>
            <div className="flex gap-3 rounded-2xl bg-cream p-4"><MapPin className="size-5 text-teal-700" /><div><div className="text-xs font-semibold text-muted">{t('Where', 'कहाँ')}</div><div className="font-bold">{e.venue}</div><div className="text-xs text-muted">{e.district}, {e.state}</div></div></div>
          </div>
          <p className="whitespace-pre-wrap leading-relaxed">{e.description}</p>
          {e.padsTarget > 0 && (
            <div>
              <div className="mb-1 flex justify-between text-sm font-bold"><span className="inline-flex items-center gap-1"><Package className="size-4 text-rose-500" />{t('Pads goal', 'पैड लक्ष्य')}</span><span>{e.padsDistributed.toLocaleString('en-IN')} / {e.padsTarget.toLocaleString('en-IN')}</span></div>
              <div className="h-3 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-rose-500" style={{ width: `${pct}%` }} /></div>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm font-semibold text-muted"><Users className="size-4" />{e.signupCount} / {e.capacity} {t('signed up', 'साइन अप')}</div>

          {!e.completed && (
            <div className="flex flex-col gap-3 rounded-2xl border border-line p-4 sm:flex-row sm:items-center">
              {!e.signedUp && (
                <div className="flex gap-2">
                  <button onClick={() => setAsRole('ATTENDEE')} className={`chip ${asRole === 'ATTENDEE' ? 'chip-on' : ''}`}>{t('Attend', 'भाग लूँगी')}</button>
                  <button onClick={() => setAsRole('VOLUNTEER')} className={`chip ${asRole === 'VOLUNTEER' ? 'chip-on' : ''}`}>{t('Volunteer', 'स्वयंसेवा')}</button>
                </div>
              )}
              <Button className="sm:ml-auto" variant={e.signedUp ? 'secondary' : 'rose'} loading={busy} onClick={toggle} disabled={e.isOrganiser && e.signedUp}>
                {e.signedUp ? (e.isOrganiser ? t('You\'re organising', 'आप आयोजक हैं') : t('Cancel my spot', 'मेरी जगह रद्द करें')) : t('Count me in', 'मुझे शामिल करें')}
              </Button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <a href={directionsUrl(e.lat, e.lng)} target="_blank" rel="noreferrer" className="chip"><Navigation className="size-4" />{t('Directions', 'रास्ता')}</a>
            <button
              className="chip"
              onClick={async () => {
                const url = window.location.href;
                if (navigator.share) await navigator.share({ title: e.title, url }).catch(() => {});
                else {
                  await navigator.clipboard.writeText(url);
                  toast.success(t('Link copied', 'लिंक कॉपी हुआ'));
                }
              }}
            >
              <Share2 className="size-4" />{t('Share', 'साझा करें')}
            </button>
          </div>

          {e.isOrganiser && (
            <div className="rounded-2xl bg-teal-50 p-4">
              <div className="font-bold">{t('Organiser tools', 'आयोजक टूल')}</div>
              {e.signups && e.signups.length > 0 && (
                <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  {e.signups.map((s) => <li key={s.id}>• {s.name} <span className="text-xs text-muted">({s.asRole.toLowerCase()})</span></li>)}
                </ul>
              )}
              {e.completed ? (
                <p className="mt-2 text-sm">{t(`Recorded: ${e.padsDistributed} pads, ${e.peopleReached} people reached. Thank you!`, `दर्ज: ${e.padsDistributed} पैड, ${e.peopleReached} लोगों तक पहुँचे। धन्यवाद!`)}</p>
              ) : (
                <Button className="mt-3" size="sm" variant="saffron" onClick={() => setDone(true)} icon={<CheckCircle2 className="size-4" />}>{t('Mark complete & record impact', 'पूरा करें और असर दर्ज करें')}</Button>
              )}
            </div>
          )}
        </div>
      </Card>

      <Modal open={done} onClose={() => setDone(false)} title={t('Record the impact', 'असर दर्ज करें')}>
        <div className="space-y-3">
          <Field label={t('Pads distributed', 'बाँटे गए पैड')}><input className="field" type="number" min={0} value={pads} onChange={(ev) => setPads(Number(ev.target.value))} /></Field>
          <Field label={t('People reached', 'कितने लोगों तक पहुँचे')}><input className="field" type="number" min={0} value={people} onChange={(ev) => setPeople(Number(ev.target.value))} /></Field>
          <p className="text-xs text-muted">{t('Please enter real numbers — they appear on Vijayaa\'s public impact counter.', 'कृपया असली संख्या दर्ज करें — ये विजया के सार्वजनिक असर काउंटर पर दिखती हैं।')}</p>
          <Button
            className="w-full"
            onClick={async () => {
              await api.post(`/outreach/events/${id}/complete`, { padsDistributed: pads, peopleReached: people });
              qc.invalidateQueries({ queryKey: ['event', id] });
              qc.invalidateQueries({ queryKey: ['impact'] });
              toast.success(t('Impact recorded. Amazing work! 🎉', 'असर दर्ज हुआ। शानदार काम! 🎉'));
              setDone(false);
            }}
          >
            {t('Save', 'सहेजें')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
