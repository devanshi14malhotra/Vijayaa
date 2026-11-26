import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Package, Send, LocateFixed, Phone } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, ErrorNote, Field, PageHeader, toast } from '../../components/ui';
import { INDIAN_STATES, fmtDate } from '../../lib/constants';

interface Req { id: string; forWhom: string; quantity: number; status: string; createdAt: string; district: string; volunteer: { name: string; phone: string | null } | null }

export default function PadRequest() {
  const t = useT();
  const { lang, user } = useApp();
  const qc = useQueryClient();
  const p = user?.profile;
  const [f, setF] = useState({ forWhom: 'SELF', quantity: 2, contactName: user?.name ?? '', phone: user?.phone ?? '', address: '', district: p?.district ?? '', state: p?.state ?? 'Uttar Pradesh', note: '', lat: p?.lat ?? null as number | null, lng: p?.lng ?? null as number | null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const mine = useQuery({ queryKey: ['pad-mine'], queryFn: () => api.get<{ requests: Req[] }>('/outreach/pad-requests/mine') });
  const who = [
    { id: 'SELF', en: 'For me', hi: 'मेरे लिए', q: 2 },
    { id: 'FAMILY', en: 'My family', hi: 'मेरा परिवार', q: 5 },
    { id: 'SCHOOL', en: 'A school', hi: 'एक स्कूल', q: 50 },
    { id: 'VILLAGE', en: 'My village', hi: 'मेरा गाँव', q: 40 },
    { id: 'NGO', en: 'An NGO / group', hi: 'NGO / समूह', q: 30 },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow={t('Free pads', 'मुफ़्त पैड')} title={t('Request sanitary pads', 'सैनिटरी पैड माँगें')} subtitle={t('No one should miss school or work because they can\'t get pads. Volunteers and ASHA workers near you deliver free supplies.', 'पैड न मिलने की वजह से किसी का स्कूल या काम नहीं छूटना चाहिए। आपके पास के स्वयंसेवक और आशा कार्यकर्ता मुफ़्त पैड पहुँचाते हैं।')} />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card className="space-y-4 p-6">
          <div>
            <span className="label">{t('Who is it for?', 'किसके लिए?')}</span>
            <div className="flex flex-wrap gap-2">
              {who.map((w) => <button key={w.id} onClick={() => setF({ ...f, forWhom: w.id, quantity: w.q })} className={clsx('chip', f.forWhom === w.id && 'chip-on')}>{w[lang]}</button>)}
            </div>
          </div>
          <Field label={t('How many packs? (1 pack ≈ 8 pads)', 'कितने पैक? (1 पैक ≈ 8 पैड)')}><input className="field" type="number" min={1} max={2000} value={f.quantity} onChange={(e) => setF({ ...f, quantity: Number(e.target.value) })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('Contact name', 'संपर्क नाम')}><input className="field" value={f.contactName} onChange={(e) => setF({ ...f, contactName: e.target.value })} /></Field>
            <Field label={t('Phone', 'फ़ोन')} hint={t('Only shown to the volunteer who takes your request', 'सिर्फ़ उस स्वयंसेवक को दिखेगा जो अनुरोध लेगा')}><input className="field" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          </div>
          <Field label={t('Address / landmark', 'पता / निशानी')}><textarea className="field" rows={2} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('District', 'ज़िला')}><input className="field" value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })} /></Field>
            <Field label={t('State', 'राज्य')}><select className="field" value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })}>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          </div>
          <Button variant="secondary" size="sm" icon={<LocateFixed className="size-4" />} onClick={() => navigator.geolocation?.getCurrentPosition((pos) => { setF((x) => ({ ...x, lat: pos.coords.latitude, lng: pos.coords.longitude })); toast.success(t('Location added', 'लोकेशन जोड़ी')); })}>{f.lat ? t('Location added ✓', 'लोकेशन जोड़ी ✓') : t('Add my location (helps volunteers)', 'मेरी लोकेशन जोड़ें (स्वयंसेवकों को मदद)')}</Button>
          <Field label={t('Anything else? (optional)', 'और कुछ? (वैकल्पिक)')}><textarea className="field" rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
          <ErrorNote error={error} />
          <Button
            className="w-full"
            variant="rose"
            size="lg"
            loading={busy}
            disabled={f.contactName.length < 2 || f.phone.length < 10 || f.address.length < 5 || f.district.length < 2}
            icon={<Send className="size-5" />}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await api.post('/outreach/pad-requests', { ...f, note: f.note || undefined });
                toast.success(t('Request sent! A volunteer will contact you soon 💛', 'अनुरोध भेजा! एक स्वयंसेवक जल्द संपर्क करेंगे 💛'));
                qc.invalidateQueries({ queryKey: ['pad-mine'] });
                setF({ ...f, address: '', note: '' });
              } catch (e) {
                setError(e);
              } finally {
                setBusy(false);
              }
            }}
          >
            {t('Send request', 'अनुरोध भेजें')}
          </Button>
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <div className="mb-2 font-bold">{t('Your requests', 'आपके अनुरोध')}</div>
            {(mine.data?.requests ?? []).length === 0 ? (
              <p className="text-sm text-muted">{t('No requests yet.', 'अभी कोई अनुरोध नहीं।')}</p>
            ) : (
              <ul className="space-y-2">
                {mine.data!.requests.map((r) => (
                  <li key={r.id} className="rounded-xl bg-cream p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{r.quantity} {t('packs', 'पैक')}</span>
                      <Badge tone={r.status === 'OPEN' ? 'saffron' : r.status === 'FULFILLED' ? 'green' : r.status === 'CANCELLED' ? 'red' : 'teal'}>{{ OPEN: t('Waiting for volunteer', 'स्वयंसेवक का इंतज़ार'), CLAIMED: t('On the way', 'रास्ते में'), FULFILLED: t('Delivered', 'पहुँच गया'), CANCELLED: t('Cancelled', 'रद्द') }[r.status]}</Badge>
                    </div>
                    <div className="text-xs text-muted">{fmtDate(r.createdAt, lang)} · {r.district}</div>
                    {r.volunteer && <div className="mt-1 flex items-center gap-1 text-xs"><Phone className="size-3" />{r.volunteer.name}{r.volunteer.phone ? ` · ${r.volunteer.phone}` : ''}</div>}
                    {(r.status === 'OPEN' || r.status === 'CLAIMED') && (
                      <button className="mt-1 text-xs font-bold text-red-600" onClick={async () => { await api.post(`/outreach/pad-requests/${r.id}/cancel`); qc.invalidateQueries({ queryKey: ['pad-mine'] }); }}>{t('Cancel', 'रद्द करें')}</button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="bg-saffron-50/70 p-5">
            <div className="flex items-center gap-2 font-bold"><Package className="size-4 text-saffron-600" />{t('Other ways to get pads', 'पैड पाने के दूसरे तरीके')}</div>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>• {t('₹1 Suvidha pads at Jan Aushadhi Kendras', 'जन औषधि केंद्रों पर ₹1 सुविधा पैड')}</li>
              <li>• {t('Free pads for girls via ASHA & schools (Menstrual Hygiene Scheme)', 'आशा और स्कूलों से लड़कियों को मुफ़्त पैड (मासिक धर्म स्वच्छता योजना)')}</li>
              <li>• {t('Reusable cloth pads or a menstrual cup save money long-term', 'दोबारा इस्तेमाल होने वाले कपड़े के पैड या कप लंबे समय में पैसे बचाते हैं')}</li>
            </ul>
            <Link to="/care?type=JAN_AUSHADHI" className="mt-3 inline-block text-sm font-bold text-teal-700">{t('Find ₹1 pads near me →', 'पास में ₹1 पैड खोजें →')}</Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
