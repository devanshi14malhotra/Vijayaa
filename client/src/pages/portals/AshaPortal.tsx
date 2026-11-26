import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PhoneCall, CheckCircle2, Package, CalendarPlus, MapPinPlus, HelpCircle } from 'lucide-react';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Badge, Button, Card, Empty, Field, LinkButton, Modal, PageHeader, Segmented, Spinner, Stat, toast } from '../../components/ui';
import { FACILITY_TYPES, fmtDate, stageLabel } from '../../lib/constants';

interface Cb { id: string; phone: string; topic: string; preferredTime: string | null; status: string; createdAt: string; ashaId: string | null; requester: { name: string; profile: { age: number | null; lifeStage: string; district: string | null; city: string | null } | null } }

export default function AshaPortal() {
  const t = useT();
  const { lang, user } = useApp();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'OPEN' | 'CLAIMED' | 'FULFILLED'>('OPEN');
  const q = useQuery({ queryKey: ['asha-callbacks'], queryFn: () => api.get<{ callbacks: Cb[] }>('/care/asha/callbacks') });
  const all = q.data?.callbacks ?? [];
  const list = all.filter((c) => c.status === tab);
  const [facOpen, setFacOpen] = useState(false);

  async function update(id: string, status: 'CLAIMED' | 'FULFILLED') {
    await api.patch(`/care/asha/callbacks/${id}`, { status });
    qc.invalidateQueries({ queryKey: ['asha-callbacks'] });
    toast.success(status === 'CLAIMED' ? t('Marked — please call her soon', 'चिह्नित — कृपया जल्द कॉल करें') : t('Marked done. Thank you, didi! 💛', 'पूरा चिह्नित। धन्यवाद दीदी! 💛'));
  }

  return (
    <div>
      <PageHeader
        eyebrow={t('ASHA portal', 'आशा पोर्टल')}
        title={t(`Namaste, ${user?.name.split(' ')[0]} didi`, `नमस्ते, ${user?.name.split(' ')[0]} दीदी`)}
        subtitle={user?.ashaProfile ? `${user.ashaProfile.district}, ${user.ashaProfile.state}` : undefined}
        action={
          <>
            <LinkButton to="/outreach?tab=requests" variant="rose" size="sm" icon={<Package className="size-4" />}>{t('Pad requests', 'पैड अनुरोध')}</LinkButton>
            <LinkButton to="/outreach" variant="secondary" size="sm" icon={<CalendarPlus className="size-4" />}>{t('Events', 'कार्यक्रम')}</LinkButton>
            <Button variant="secondary" size="sm" onClick={() => setFacOpen(true)} icon={<MapPinPlus className="size-4" />}>{t('Add a health centre', 'स्वास्थ्य केंद्र जोड़ें')}</Button>
          </>
        }
      />
      <div className="mb-6 grid grid-cols-3 gap-3">
        <Stat label={t('New requests', 'नए अनुरोध')} value={all.filter((c) => c.status === 'OPEN').length} icon={<PhoneCall className="size-5" />} tone="rose" />
        <Stat label={t('To call', 'कॉल करना है')} value={all.filter((c) => c.status === 'CLAIMED').length} icon={<PhoneCall className="size-5" />} tone="saffron" />
        <Stat label={t('Helped', 'मदद की')} value={all.filter((c) => c.status === 'FULFILLED').length} icon={<CheckCircle2 className="size-5" />} />
      </div>
      <Segmented className="mb-4" value={tab} onChange={setTab} options={[{ id: 'OPEN', label: t('New', 'नए') }, { id: 'CLAIMED', label: t('To call', 'कॉल करना है') }, { id: 'FULFILLED', label: t('Done', 'पूरे') }]} />
      {q.isLoading ? <Spinner /> : list.length === 0 ? <Empty icon={<PhoneCall className="size-6" />} title={t('Nothing here right now', 'अभी यहाँ कुछ नहीं')} text={t('Women in your district can request a call-back from the Rural Help page.', 'आपके ज़िले की महिलाएँ Rural Help पेज से कॉल-बैक माँग सकती हैं।')} /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-bold">{c.requester.name}</div>
                  <div className="text-sm text-muted">{c.requester.profile?.age ? `${c.requester.profile.age} ${t('yrs', 'वर्ष')} · ` : ''}{stageLabel(c.requester.profile?.lifeStage, lang)}{c.requester.profile?.city ? ` · ${c.requester.profile.city}` : ''}</div>
                </div>
                <span className="text-xs text-muted">{fmtDate(c.createdAt, lang)}</span>
              </div>
              <p className="mt-2 rounded-xl bg-cream p-3 text-sm">{c.topic}</p>
              {c.preferredTime && <div className="mt-1 text-xs text-muted">🕒 {c.preferredTime}</div>}
              {!c.ashaId && <Badge tone="saffron" className="mt-2">{t('Open to any health worker in district', 'ज़िले की किसी भी कार्यकर्ता के लिए')}</Badge>}
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`tel:${c.phone}`} className="chip"><PhoneCall className="size-4" />{c.phone}</a>
                {c.status === 'OPEN' && <Button size="sm" onClick={() => update(c.id, 'CLAIMED')}>{t('I\'ll call', 'मैं कॉल करूँगी')}</Button>}
                {c.status === 'CLAIMED' && <Button size="sm" variant="saffron" onClick={() => update(c.id, 'FULFILLED')} icon={<CheckCircle2 className="size-4" />}>{t('Done', 'हो गया')}</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}
      <Card className="mt-6 flex items-start gap-3 p-5">
        <HelpCircle className="mt-0.5 size-5 text-teal-700" />
        <div className="text-sm">
          <b>{t('You can also answer anonymous questions', 'आप गुमनाम सवालों के जवाब भी दे सकती हैं')}</b> — {t('your local knowledge matters.', 'आपकी स्थानीय जानकारी मायने रखती है।')} <a href="/ask" className="font-bold text-teal-700">{t('See questions →', 'सवाल देखें →')}</a>
        </div>
      </Card>
      <AddFacility open={facOpen} onClose={() => setFacOpen(false)} />
    </div>
  );
}

function AddFacility({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { lang, user } = useApp();
  const [f, setF] = useState({ name: '', type: 'PHC', address: '', district: user?.ashaProfile?.district ?? '', state: user?.ashaProfile?.state ?? '', lat: 0, lng: 0, phone: '', hours: '', freePads: false });
  return (
    <Modal open={open} onClose={onClose} title={t('Add a health centre', 'स्वास्थ्य केंद्र जोड़ें')}>
      <div className="space-y-3">
        <Field label={t('Name', 'नाम')}><input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label={t('Type', 'प्रकार')}>
          <select className="field" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{Object.entries(FACILITY_TYPES).map(([k, v]) => <option key={k} value={k}>{v[lang]}</option>)}</select>
        </Field>
        <Field label={t('Address', 'पता')}><input className="field" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={t('Phone', 'फ़ोन')}><input className="field" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          <Field label={t('Hours', 'समय')}><input className="field" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} /></Field>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-teal-700" checked={f.freePads} onChange={(e) => setF({ ...f, freePads: e.target.checked })} />{t('Gives free pads', 'मुफ़्त पैड देता है')}</label>
        <Button variant="secondary" size="sm" onClick={() => navigator.geolocation?.getCurrentPosition((p) => setF((x) => ({ ...x, lat: p.coords.latitude, lng: p.coords.longitude })))}>{f.lat ? `📍 ${f.lat.toFixed(4)}, ${f.lng.toFixed(4)}` : t('Use my current location (stand at the centre)', 'मेरी लोकेशन (केंद्र पर खड़े होकर)')}</Button>
        <Button
          className="w-full"
          disabled={!f.name || !f.address || !f.lat || !f.district || !f.state}
          onClick={async () => {
            try {
              await api.post('/care/facilities', { ...f, phone: f.phone || undefined, hours: f.hours || undefined, services: [] });
              toast.success(t('Added — it will show after admin verification.', 'जोड़ा गया — एडमिन सत्यापन के बाद दिखेगा।'));
              onClose();
            } catch (e) { toast.error((e as Error).message); }
          }}
        >
          {t('Submit', 'भेजें')}
        </Button>
      </div>
    </Modal>
  );
}
