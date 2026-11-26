import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, MapPin, Users, Package, HandHeart, CheckCircle2, Phone, Map as MapIcon, List, Truck } from 'lucide-react';
import clsx from 'clsx';
import { api, qs } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, Empty, ErrorNote, Field, LinkButton, Modal, PageHeader, SampleTag, Segmented, Spinner, Stat, toast } from '../../components/ui';
import { EVENT_TYPES, INDIAN_STATES, fmtDate, fmtDateTime } from '../../lib/constants';
import type { MapPoint } from '../../components/MapView';

const MapView = lazy(() => import('../../components/MapView').then((m) => ({ default: m.MapView })));

export interface EventItem { id: string; title: string; description: string; type: string; startsAt: string; venue: string; district: string; state: string; lat: number; lng: number; capacity: number; padsTarget: number; padsDistributed: number; peopleReached: number; completed: boolean; isSample: boolean; creator: { name: string; role: string }; signedUp: boolean; spotsLeft: number; distanceKm: number | null }
interface PadReq { id: string; forWhom: string; quantity: number; contactName: string; phone: string; address: string; district: string; state: string; note: string | null; status: string; createdAt: string; volunteerId: string | null; volunteer: { name: string } | null }
interface Impact { members: number; eventsHeld: number; padsDistributed: number; peopleReached: number; requestsFulfilled: number; volunteers: number }

export default function Outreach() {
  const t = useT();
  const { lang, user, lowData } = useApp();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as 'events' | 'requests' | 'impact') ?? 'events';
  const [type, setType] = useState('ALL');
  const [state, setState] = useState('');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [create, setCreate] = useState(false);
  const isHelper = user && ['VOLUNTEER', 'ASHA', 'ADMIN'].includes(user.role);
  const canCreate = user && ['VOLUNTEER', 'ASHA', 'DOCTOR', 'ADMIN'].includes(user.role);

  const events = useQuery({ queryKey: ['events', type, state], queryFn: () => api.get<{ events: EventItem[] }>(`/outreach/events${qs({ type, state, lat: user?.profile?.lat, lng: user?.profile?.lng })}`), enabled: tab === 'events' });
  const [reqStatus, setReqStatus] = useState<'OPEN' | 'CLAIMED' | 'FULFILLED'>('OPEN');
  const requests = useQuery({ queryKey: ['pad-requests', reqStatus], queryFn: () => api.get<{ requests: PadReq[] }>(`/outreach/pad-requests?status=${reqStatus}`), enabled: tab === 'requests' && !!isHelper });
  const impact = useQuery({ queryKey: ['impact'], queryFn: () => api.get<Impact>('/outreach/impact') });

  const points: MapPoint[] = (events.data?.events ?? []).map((e) => ({
    id: e.id,
    lat: e.lat,
    lng: e.lng,
    color: '#DB2777',
    label: EVENT_TYPES[e.type]?.emoji,
    popup: (
      <div className="font-sans">
        <div className="font-bold">{e.title}</div>
        <div className="text-xs">{fmtDateTime(e.startsAt, lang)}</div>
        <a href={`/outreach/events/${e.id}`} className="text-xs font-bold text-teal-700">{t('Details →', 'विवरण →')}</a>
      </div>
    ),
  }));

  return (
    <div>
      <PageHeader
        eyebrow={t('Physical action', 'ज़मीनी काम')}
        title={t('Volunteer, pad drives & sessions', 'स्वयंसेवा, पैड ड्राइव और सत्र')}
        subtitle={t('We don\'t just track symptoms — we take pads and knowledge to where they\'re needed most. Join an event, request supplies, or volunteer.', 'हम सिर्फ़ लक्षण ट्रैक नहीं करते — हम पैड और जानकारी वहाँ पहुँचाते हैं जहाँ सबसे ज़्यादा ज़रूरत है। कार्यक्रम से जुड़ें, सामान माँगें या स्वयंसेवा करें।')}
        action={
          <>
            <LinkButton to="/outreach/request" variant="rose" icon={<Package className="size-4" />}>{t('Request pads', 'पैड माँगें')}</LinkButton>
            {canCreate && <Button variant="secondary" onClick={() => setCreate(true)} icon={<CalendarPlus className="size-4" />}>{t('Create event', 'कार्यक्रम बनाएँ')}</Button>}
            {!user && <LinkButton to="/signup" variant="secondary" icon={<HandHeart className="size-4" />}>{t('Become a volunteer', 'स्वयंसेवक बनें')}</LinkButton>}
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t('Pads distributed', 'पैड बाँटे')} value={(impact.data?.padsDistributed ?? 0).toLocaleString('en-IN')} icon={<Package className="size-5" />} tone="rose" />
        <Stat label={t('People reached', 'लोगों तक पहुँचे')} value={(impact.data?.peopleReached ?? 0).toLocaleString('en-IN')} icon={<Users className="size-5" />} tone="teal" />
        <Stat label={t('Events held', 'कार्यक्रम हुए')} value={impact.data?.eventsHeld ?? 0} icon={<CalendarPlus className="size-5" />} tone="saffron" />
        <Stat label={t('Requests fulfilled', 'अनुरोध पूरे')} value={impact.data?.requestsFulfilled ?? 0} icon={<Truck className="size-5" />} tone="violet" />
      </div>

      <Segmented
        className="mb-5"
        value={tab}
        onChange={(v) => setParams({ tab: v }, { replace: true })}
        options={[
          { id: 'events', label: t('Upcoming events', 'आगामी कार्यक्रम') },
          ...(isHelper ? [{ id: 'requests' as const, label: t('Pad request queue', 'पैड अनुरोध सूची') }] : []),
        ]}
      />

      {tab === 'events' && (
        <>
          <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="flex flex-wrap gap-2">
              {['ALL', ...Object.keys(EVENT_TYPES)].map((ty) => (
                <button key={ty} onClick={() => setType(ty)} className={clsx('chip', type === ty && 'chip-on')}>{ty === 'ALL' ? t('All', 'सभी') : `${EVENT_TYPES[ty].emoji} ${EVENT_TYPES[ty][lang]}`}</button>
              ))}
            </div>
            <div className="flex gap-2 lg:ml-auto">
              <select className="field !h-10 !py-1.5 text-sm" value={state} onChange={(e) => setState(e.target.value)} aria-label={t('State', 'राज्य')}>
                <option value="">{t('All states', 'सभी राज्य')}</option>
                {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <div className="inline-flex rounded-full bg-sand p-1">
                <button onClick={() => setView('list')} className={clsx('rounded-full px-3 py-1.5', view === 'list' && 'bg-white shadow-sm')} aria-label="List"><List className="size-4" /></button>
                <button onClick={() => setView('map')} className={clsx('rounded-full px-3 py-1.5', view === 'map' && 'bg-white shadow-sm')} aria-label="Map"><MapIcon className="size-4" /></button>
              </div>
            </div>
          </div>
          {events.isLoading ? (
            <Spinner />
          ) : (events.data?.events.length ?? 0) === 0 ? (
            <Empty icon={<CalendarPlus className="size-6" />} title={t('No upcoming events here', 'यहाँ कोई आगामी कार्यक्रम नहीं')} text={t('Volunteers and ASHA workers can create one in a minute.', 'स्वयंसेवक और आशा कार्यकर्ता एक मिनट में बना सकते हैं।')} />
          ) : view === 'map' && !lowData ? (
            <Card className="overflow-hidden p-2">
              <Suspense fallback={<Spinner />}>
                <MapView center={[22.5, 79]} zoom={5} points={points} height={480} />
              </Suspense>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {events.data?.events.map((e) => (
                <Link key={e.id} to={`/outreach/events/${e.id}`} className="card flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone="rose">{EVENT_TYPES[e.type]?.emoji} {EVENT_TYPES[e.type]?.[lang]}</Badge>
                    <div className="flex items-center gap-1.5">
                      <SampleTag show={e.isSample} />
                      {e.signedUp && <Badge tone="teal"><CheckCircle2 className="size-3" />{t('Going', 'जा रहे')}</Badge>}
                    </div>
                  </div>
                  <div className="mt-2 font-display text-lg font-bold leading-snug">{e.title}</div>
                  <div className="mt-1 text-sm font-semibold text-teal-700">{fmtDateTime(e.startsAt, lang)}</div>
                  <div className="mt-1 flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" />{e.venue}{e.distanceKm != null ? ` · ${e.distanceKm} km` : ''}</div>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-ink/80">{e.description}</p>
                  <div className="mt-3 flex items-center justify-between text-xs font-bold text-muted">
                    <span>{e.spotsLeft} {t('spots left', 'जगह बाकी')}</span>
                    {e.padsTarget > 0 && <span>{t('Goal:', 'लक्ष्य:')} {e.padsTarget.toLocaleString('en-IN')} {t('pads', 'पैड')}</span>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'requests' && isHelper && (
        <>
          <Segmented className="mb-4" value={reqStatus} onChange={setReqStatus} options={[{ id: 'OPEN', label: t('Open', 'खुले') }, { id: 'CLAIMED', label: t('Claimed by me', 'मेरे लिए') }, { id: 'FULFILLED', label: t('Delivered', 'पहुँचाए') }]} />
          {requests.isLoading ? (
            <Spinner />
          ) : (requests.data?.requests.length ?? 0) === 0 ? (
            <Empty icon={<Package className="size-6" />} title={t('Nothing here right now', 'अभी यहाँ कुछ नहीं')} />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {requests.data?.requests.map((r) => (
                <Card key={r.id} className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-display text-lg font-bold">{r.quantity} {t('packs', 'पैक')} · {{ SELF: t('Self', 'स्वयं'), FAMILY: t('Family', 'परिवार'), SCHOOL: t('School', 'स्कूल'), VILLAGE: t('Village', 'गाँव'), NGO: 'NGO' }[r.forWhom]}</div>
                      <div className="text-sm text-muted">{r.district}, {r.state} · {fmtDate(r.createdAt, lang)}</div>
                    </div>
                    <Badge tone={r.status === 'OPEN' ? 'saffron' : r.status === 'FULFILLED' ? 'green' : 'teal'}>{r.status}</Badge>
                  </div>
                  {r.note && <p className="mt-2 text-sm italic text-ink/80">“{r.note}”</p>}
                  <div className="mt-3 space-y-1 text-sm">
                    <div><b>{r.contactName}</b></div>
                    <div className="flex items-center gap-1.5 text-muted"><Phone className="size-3.5" />{r.phone}</div>
                    <div className="flex items-center gap-1.5 text-muted"><MapPin className="size-3.5" />{r.address}</div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    {r.status === 'OPEN' && (
                      <Button size="sm" icon={<HandHeart className="size-4" />} onClick={async () => {
                        try {
                          await api.post(`/outreach/pad-requests/${r.id}/claim`);
                          toast.success(t('Claimed — contact details are now visible.', 'आपने लिया — संपर्क विवरण अब दिख रहा है।'));
                          qc.invalidateQueries({ queryKey: ['pad-requests'] });
                        } catch (e) { toast.error((e as Error).message); }
                      }}>{t('I\'ll deliver this', 'मैं पहुँचाऊँगा/गी')}</Button>
                    )}
                    {r.status === 'CLAIMED' && (
                      <>
                        <a href={`tel:${r.phone}`} className="chip"><Phone className="size-4" />{t('Call', 'कॉल')}</a>
                        <Button size="sm" variant="saffron" icon={<CheckCircle2 className="size-4" />} onClick={async () => {
                          await api.post(`/outreach/pad-requests/${r.id}/fulfil`);
                          toast.success(t('Marked delivered. Thank you! 💛', 'पहुँचाया चिह्नित। धन्यवाद! 💛'));
                          qc.invalidateQueries({ queryKey: ['pad-requests'] });
                          qc.invalidateQueries({ queryKey: ['impact'] });
                        }}>{t('Mark delivered', 'पहुँचाया')}</Button>
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
      <CreateEvent open={create} onClose={() => setCreate(false)} onCreated={(id) => nav(`/outreach/events/${id}`)} />
    </div>
  );
}

function CreateEvent({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const t = useT();
  const { lang, user } = useApp();
  const qc = useQueryClient();
  const [f, setF] = useState({ title: '', description: '', type: 'PAD_DRIVE', startsAt: '', venue: '', district: user?.profile?.district ?? '', state: user?.profile?.state ?? 'Uttar Pradesh', lat: user?.profile?.lat ?? 0, lng: user?.profile?.lng ?? 0, capacity: 30, padsTarget: 500 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  return (
    <Modal open={open} onClose={onClose} title={t('Create an event', 'कार्यक्रम बनाएँ')} wide>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label={t('Title', 'शीर्षक')}><input className="field" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field></div>
        <Field label={t('Type', 'प्रकार')}>
          <select className="field" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
            {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v[lang]}</option>)}
          </select>
        </Field>
        <Field label={t('Date & time', 'तारीख़ और समय')}><input className="field" type="datetime-local" value={f.startsAt} onChange={(e) => setF({ ...f, startsAt: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label={t('Description', 'विवरण')}><textarea className="field" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field></div>
        <div className="sm:col-span-2"><Field label={t('Venue', 'स्थान')}><input className="field" value={f.venue} onChange={(e) => setF({ ...f, venue: e.target.value })} /></Field></div>
        <Field label={t('District', 'ज़िला')}><input className="field" value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })} /></Field>
        <Field label={t('State', 'राज्य')}>
          <select className="field" value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })}>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field label={t('Capacity', 'क्षमता')}><input className="field" type="number" min={1} value={f.capacity} onChange={(e) => setF({ ...f, capacity: Number(e.target.value) })} /></Field>
        <Field label={t('Pads goal', 'पैड लक्ष्य')}><input className="field" type="number" min={0} value={f.padsTarget} onChange={(e) => setF({ ...f, padsTarget: Number(e.target.value) })} /></Field>
        <div className="sm:col-span-2 flex items-center justify-between gap-2 rounded-xl bg-sand/60 p-3 text-sm">
          <span>{f.lat ? `📍 ${f.lat.toFixed(4)}, ${f.lng.toFixed(4)}` : t('Add the venue location so people can find it on the map', 'स्थान जोड़ें ताकि लोग नक्शे पर ढूँढ सकें')}</span>
          <Button size="sm" variant="secondary" onClick={() => navigator.geolocation?.getCurrentPosition((p) => setF((x) => ({ ...x, lat: p.coords.latitude, lng: p.coords.longitude })))}>{t('Use my location', 'मेरी लोकेशन')}</Button>
        </div>
      </div>
      <div className="mt-4"><ErrorNote error={error} /></div>
      <Button
        className="mt-4 w-full"
        loading={busy}
        disabled={!f.title || !f.startsAt || !f.venue || !f.lat}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            const r = await api.post<{ event: { id: string } }>('/outreach/events', { ...f, startsAt: f.startsAt });
            qc.invalidateQueries({ queryKey: ['events'] });
            toast.success(t('Event created!', 'कार्यक्रम बन गया!'));
            onClose();
            onCreated(r.event.id);
          } catch (e) {
            setError(e);
          } finally {
            setBusy(false);
          }
        }}
      >
        {t('Publish event', 'कार्यक्रम प्रकाशित करें')}
      </Button>
    </Modal>
  );
}
