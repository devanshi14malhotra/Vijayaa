import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LocateFixed, Navigation, Phone, Clock, Map as MapIcon, List, Globe, Stethoscope, Package, Search } from 'lucide-react';
import clsx from 'clsx';
import { api, qs } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, PageHeader, SampleTag, Spinner, toast } from '../../components/ui';
import { FACILITY_TYPES, INDIAN_STATES } from '../../lib/constants';
import type { Facility, NearbyPlace } from '../../lib/types';
import { directionsUrl, type MapPoint } from '../../components/MapView';

const MapView = lazy(() => import('../../components/MapView').then((m) => ({ default: m.MapView })));

const OSM_COLORS: Record<string, string> = { hospital: '#0369A1', clinic: '#7C3AED', doctors: '#7C3AED', pharmacy: '#15803D' };

export default function FindCare() {
  const t = useT();
  const { lang, user, lowData } = useApp();
  const [params, setParams] = useSearchParams();
  const type = params.get('type') ?? 'ALL';
  const [state, setState] = useState(user?.profile?.state ?? '');
  const [me, setMe] = useState<[number, number] | null>(user?.profile?.lat && user?.profile?.lng ? [user.profile.lat, user.profile.lng] : null);
  const [locating, setLocating] = useState(false);
  const [live, setLive] = useState(true);
  const [view, setView] = useState<'map' | 'list'>(lowData ? 'list' : 'map');
  const [mapOn, setMapOn] = useState(!lowData);

  const facQ = useQuery({
    queryKey: ['facilities', type, state, me?.[0], me?.[1]],
    queryFn: () => api.get<{ facilities: Facility[] }>(`/care/facilities${qs({ type: type === 'ALL' ? undefined : type, state: me ? undefined : state, lat: me?.[0], lng: me?.[1], radiusKm: 60 })}`),
  });
  const osmQ = useQuery({
    queryKey: ['osm', me?.[0]?.toFixed(2), me?.[1]?.toFixed(2)],
    queryFn: () => api.get<{ places: NearbyPlace[] }>(`/care/facilities/nearby${qs({ lat: me![0], lng: me![1], radiusKm: 8 })}`),
    enabled: !!me && live,
    staleTime: 10 * 60_000,
  });

  const facilities = facQ.data?.facilities ?? [];
  const osm = (live && me ? osmQ.data?.places ?? [] : []).filter((p) => type === 'ALL' || (type === 'PHARMACY' && p.kind === 'pharmacy') || ((type === 'HOSPITAL' || type === 'DISTRICT_HOSPITAL') && p.kind === 'hospital') || (type === 'CLINIC' && (p.kind === 'clinic' || p.kind === 'doctors')));

  const points: MapPoint[] = useMemo(
    () => [
      ...facilities.map((f) => ({
        id: f.id,
        lat: f.lat,
        lng: f.lng,
        color: FACILITY_TYPES[f.type]?.color ?? '#0F5E5A',
        label: f.type === 'JAN_AUSHADHI' ? '₹1' : f.type === 'PAD_BANK' ? '♥' : undefined,
        popup: (
          <div className="min-w-48 font-sans">
            <div className="font-bold">{f.name}</div>
            <div className="text-xs text-gray-600">{FACILITY_TYPES[f.type]?.[lang]}</div>
            {f.hours && <div className="mt-1 text-xs">🕒 {f.hours}</div>}
            <a className="mt-1 block text-xs font-bold text-teal-700" href={directionsUrl(f.lat, f.lng)} target="_blank" rel="noreferrer">{t('Directions →', 'रास्ता →')}</a>
          </div>
        ),
      })),
      ...osm.map((p) => ({
        id: p.id,
        lat: p.lat,
        lng: p.lng,
        color: OSM_COLORS[p.kind] ?? '#6F655C',
        popup: (
          <div className="min-w-44 font-sans">
            <div className="font-bold">{p.name}</div>
            <div className="text-xs text-gray-600">{p.kind} · OpenStreetMap · {p.distanceKm} km</div>
            {p.phone && <a className="block text-xs" href={`tel:${p.phone}`}>📞 {p.phone}</a>}
            <a className="mt-1 block text-xs font-bold text-teal-700" href={directionsUrl(p.lat, p.lng)} target="_blank" rel="noreferrer">{t('Directions →', 'रास्ता →')}</a>
          </div>
        ),
      })),
    ],
    [facilities, osm, lang], // eslint-disable-line react-hooks/exhaustive-deps
  );

  function locate() {
    if (!navigator.geolocation) return toast.error(t('Location not available', 'लोकेशन उपलब्ध नहीं'));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMe([p.coords.latitude, p.coords.longitude]);
        setLocating(false);
      },
      () => {
        setLocating(false);
        toast.error(t('Could not get your location — choose a state instead.', 'लोकेशन नहीं मिली — राज्य चुनें।'));
      },
      { timeout: 12000 },
    );
  }

  const types = ['ALL', 'PHC', 'CHC', 'DISTRICT_HOSPITAL', 'JAN_AUSHADHI', 'PAD_BANK', 'ANGANWADI', 'PHARMACY', 'CLINIC'];
  const center: [number, number] = me ?? (facilities[0] ? [facilities[0].lat, facilities[0].lng] : [22.5, 79]);
  const zoom = me ? 12 : facilities.length && state ? 8 : 5;

  return (
    <div>
      <PageHeader
        eyebrow={t('Find care', 'देखभाल खोजें')}
        title={t('Health care near you', 'आपके पास स्वास्थ्य सेवा')}
        subtitle={t('PHCs, hospitals, pharmacies, ₹1 pad centres and free pad banks — plus live results from OpenStreetMap around you.', 'PHC, अस्पताल, दवा दुकानें, ₹1 पैड केंद्र और मुफ़्त पैड बैंक — साथ में आपके आसपास OpenStreetMap से लाइव नतीजे।')}
        action={
          <>
            <Button variant="secondary" onClick={locate} loading={locating} icon={<LocateFixed className="size-4 text-teal-700" />}>{me ? t('Update location', 'लोकेशन अपडेट करें') : t('Near me', 'मेरे पास')}</Button>
            <Link to="/doctors" className="inline-flex h-11 items-center gap-2 rounded-full bg-teal-700 px-5 font-bold text-white hover:bg-teal-800"><Stethoscope className="size-4" />{t('Book a doctor', 'डॉक्टर बुक करें')}</Link>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          {types.map((ty) => (
            <button key={ty} onClick={() => setParams(ty === 'ALL' ? {} : { type: ty }, { replace: true })} className={clsx('chip shrink-0', type === ty && 'chip-on')}>
              {ty !== 'ALL' && <span className="size-2.5 rounded-full" style={{ background: FACILITY_TYPES[ty]?.color }} />}
              {ty === 'ALL' ? t('All', 'सभी') : FACILITY_TYPES[ty]?.[lang]}
            </button>
          ))}
        </div>
        <div className="flex gap-2 lg:ml-auto">
          {!me && (
            <select className="field !h-10 !py-1.5 text-sm" value={state} onChange={(e) => setState(e.target.value)} aria-label={t('State', 'राज्य')}>
              <option value="">{t('All states', 'सभी राज्य')}</option>
              {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          )}
          <div className="inline-flex rounded-full bg-sand p-1">
            <button onClick={() => { setView('map'); setMapOn(true); }} className={clsx('rounded-full px-3 py-1.5', view === 'map' && 'bg-white shadow-sm')} aria-label="Map"><MapIcon className="size-4" /></button>
            <button onClick={() => setView('list')} className={clsx('rounded-full px-3 py-1.5', view === 'list' && 'bg-white shadow-sm')} aria-label="List"><List className="size-4" /></button>
          </div>
        </div>
      </div>

      {me && (
        <label className="mb-3 flex w-fit items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="size-4 accent-teal-700" checked={live} onChange={(e) => setLive(e.target.checked)} />
          <Globe className="size-4 text-teal-700" /> {t('Include live OpenStreetMap results nearby', 'पास के लाइव OpenStreetMap नतीजे शामिल करें')}
          {osmQ.isFetching && <span className="text-xs text-muted">{t('loading…', 'लोड हो रहा…')}</span>}
        </label>
      )}

      <div className={clsx('grid gap-5', view === 'map' && 'lg:grid-cols-[1.4fr_1fr]')}>
        {view === 'map' && (
          <Card className="overflow-hidden p-2">
            {mapOn ? (
              <Suspense fallback={<Spinner />}>
                <MapView center={center} zoom={zoom} points={points} me={me} height={520} />
              </Suspense>
            ) : (
              <button onClick={() => setMapOn(true)} className="grid h-[520px] w-full place-items-center rounded-xl bg-sand text-center">
                <span>
                  <MapIcon className="mx-auto size-8 text-teal-700" />
                  <span className="mt-2 block font-bold">{t('Tap to load map', 'नक्शा लोड करने के लिए टैप करें')}</span>
                  <span className="text-sm text-muted">{t('Low-data mode is on', 'कम-डेटा मोड चालू है')}</span>
                </span>
              </button>
            )}
          </Card>
        )}
        <div className={clsx('space-y-3', view === 'map' && 'max-h-[540px] overflow-y-auto pr-1', view === 'list' && 'grid gap-3 space-y-0 md:grid-cols-2')}>
          {facQ.isLoading && <Spinner />}
          {!facQ.isLoading && facilities.length === 0 && osm.length === 0 && (
            <Card className="p-6 text-center">
              <Search className="mx-auto size-6 text-muted" />
              <p className="mt-2 font-semibold">{t('No listed places here yet.', 'यहाँ अभी कोई जगह सूचीबद्ध नहीं।')}</p>
              <p className="text-sm text-muted">{t('Try "Near me" for live results, or call 104 for the nearest government health centre.', 'लाइव नतीजों के लिए "मेरे पास" आज़माएँ, या नज़दीकी सरकारी केंद्र के लिए 104 पर कॉल करें।')}</p>
            </Card>
          )}
          {facilities.map((f) => (
            <Card key={f.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold">{f.name}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <Badge tone="teal"><span className="size-2 rounded-full" style={{ background: FACILITY_TYPES[f.type]?.color }} />{FACILITY_TYPES[f.type]?.[lang]}</Badge>
                    {f.freePads && <Badge tone="rose"><Package className="size-3" />{t('Free pads', 'मुफ़्त पैड')}</Badge>}
                    <SampleTag show={f.isSample} />
                  </div>
                </div>
                {f.distanceKm !== null && <span className="shrink-0 text-sm font-bold text-teal-700">{f.distanceKm} km</span>}
              </div>
              <div className="mt-2 text-sm text-muted">{f.address}, {f.district}, {f.state}</div>
              {f.hours && <div className="mt-1 flex items-center gap-1.5 text-sm"><Clock className="size-3.5 text-muted" />{f.hours}</div>}
              {f.services.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{f.services.slice(0, 5).map((s) => <span key={s} className="rounded-full bg-sand px-2 py-0.5 text-xs font-semibold text-muted">{s}</span>)}</div>}
              <div className="mt-3 flex gap-2">
                <a href={directionsUrl(f.lat, f.lng)} target="_blank" rel="noreferrer" className="chip !text-xs"><Navigation className="size-3.5" />{t('Directions', 'रास्ता')}</a>
                {f.phone && <a href={`tel:${f.phone}`} className="chip !text-xs"><Phone className="size-3.5" />{t('Call', 'कॉल')}</a>}
              </div>
            </Card>
          ))}
          {osm.length > 0 && <div className="pt-2 text-xs font-bold uppercase tracking-wider text-muted">{t('Live from OpenStreetMap', 'OpenStreetMap से लाइव')}</div>}
          {osm.map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold">{p.name}</div>
                  <Badge><span className="size-2 rounded-full" style={{ background: OSM_COLORS[p.kind] }} />{p.kind}</Badge>
                </div>
                <span className="shrink-0 text-sm font-bold text-teal-700">{p.distanceKm} km</span>
              </div>
              {p.address && <div className="mt-1 text-sm text-muted">{p.address}</div>}
              <div className="mt-3 flex gap-2">
                <a href={directionsUrl(p.lat, p.lng)} target="_blank" rel="noreferrer" className="chip !text-xs"><Navigation className="size-3.5" />{t('Directions', 'रास्ता')}</a>
                {p.phone && <a href={`tel:${p.phone}`} className="chip !text-xs"><Phone className="size-3.5" />{t('Call', 'कॉल')}</a>}
              </div>
            </Card>
          ))}
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-muted">{t('Listings marked "Sample" are demonstration entries — please confirm timings locally. Live results © OpenStreetMap contributors.', '"Sample" वाली सूचियाँ प्रदर्शन के लिए हैं — कृपया समय स्थानीय रूप से पुष्टि करें। लाइव नतीजे © OpenStreetMap योगदानकर्ता।')}</p>
    </div>
  );
}
