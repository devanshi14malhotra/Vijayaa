import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Download, Trash2, Save, KeyRound, ShieldCheck, LocateFixed, Check } from 'lucide-react';
import clsx from 'clsx';
import { api, download } from '../lib/api';
import { useApp, useT } from '../store/app';
import { Button, Card, ErrorNote, Field, Modal, PageHeader, Toggle, toast } from '../components/ui';
import { CONDITIONS, INDIAN_STATES, STAGES } from '../lib/constants';
import type { AreaType, LifeStage, User } from '../lib/types';
import { disconnectSocket } from '../lib/socket';

export default function Settings() {
  const t = useT();
  const { user, setUser, lang, setLang, setLowData } = useApp();
  const nav = useNavigate();
  const qc = useQueryClient();
  const p = user!.profile;
  const [acct, setAcct] = useState({ name: user!.name, phone: user!.phone ?? '' });
  const [health, setHealth] = useState({
    age: p?.age ?? '',
    lifeStage: (p?.lifeStage ?? 'MENSTRUATING') as LifeStage,
    conditions: p?.conditions ?? [],
    cycleLength: p?.cycleLength ?? 28,
    periodLength: p?.periodLength ?? 5,
    state: p?.state ?? '',
    district: p?.district ?? '',
    city: p?.city ?? '',
    areaType: (p?.areaType ?? 'UNKNOWN') as AreaType,
    lat: p?.lat ?? null as number | null,
    lng: p?.lng ?? null as number | null,
    dmOptIn: p?.dmOptIn ?? false,
  });
  const [pw, setPw] = useState({ current: '', next: '' });
  const [del, setDel] = useState(false);
  const [delPw, setDelPw] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);

  async function refreshMe() {
    const r = await api.get<{ user: User }>('/auth/me');
    setUser(r.user);
  }

  async function saveAccount() {
    setBusy('acct');
    try {
      const r = await api.patch<{ user: User }>('/auth/me', { name: acct.name, phone: acct.phone || null });
      setUser(r.user);
      toast.success(t('Saved', 'सहेजा गया'));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  }
  async function saveHealth() {
    setBusy('health');
    try {
      await api.put('/profile', { ...health, age: health.age === '' ? null : Number(health.age), state: health.state || null, district: health.district || null, city: health.city || null });
      await refreshMe();
      qc.invalidateQueries({ queryKey: ['insights'] });
      qc.invalidateQueries({ queryKey: ['cycles'] });
      toast.success(t('Health profile updated', 'स्वास्थ्य प्रोफ़ाइल अपडेट'));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader eyebrow={t('Settings', 'सेटिंग्स')} title={t('Settings & privacy', 'सेटिंग्स और गोपनीयता')} />

      <Card className="space-y-4 p-6">
        <h2 className="text-xl font-bold">{t('Account', 'खाता')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('Name', 'नाम')}><input className="field" value={acct.name} onChange={(e) => setAcct({ ...acct, name: e.target.value })} /></Field>
          <Field label={t('Phone', 'फ़ोन')}><input className="field" type="tel" value={acct.phone} onChange={(e) => setAcct({ ...acct, phone: e.target.value })} /></Field>
        </div>
        <div className="text-sm text-muted">{t('Email:', 'ईमेल:')} {user!.email} · {t('Community name:', 'समुदाय नाम:')} <b className="text-teal-700">{user!.alias}</b></div>
        <Button onClick={saveAccount} loading={busy === 'acct'} icon={<Save className="size-4" />}>{t('Save account', 'खाता सहेजें')}</Button>
      </Card>

      <Card className="space-y-2 p-6">
        <h2 className="text-xl font-bold">{t('Preferences', 'पसंद')}</h2>
        <div className="flex items-center justify-between py-2">
          <span className="font-semibold">{t('Language', 'भाषा')}</span>
          <div className="inline-flex rounded-full bg-sand p-1">
            {(['en', 'hi'] as const).map((l) => (
              <button key={l} onClick={async () => { setLang(l); const r = await api.patch<{ user: User }>('/auth/me', { language: l }); setUser(r.user); }} className={clsx('rounded-full px-4 py-1.5 text-sm font-bold', lang === l ? 'bg-white text-teal-800 shadow-sm' : 'text-muted')}>{l === 'en' ? 'English' : 'हिंदी'}</button>
            ))}
          </div>
        </div>
        <Toggle checked={user!.lowDataMode} onChange={async (v) => { setLowData(v); const r = await api.patch<{ user: User }>('/auth/me', { lowDataMode: v }); setUser(r.user); }} label={t('Low-data mode', 'कम-डेटा मोड')} desc={t('Skip maps & animations; save logs offline. Great for slow internet.', 'नक्शे और एनिमेशन छोड़ें; लॉग ऑफ़लाइन सहेजें। धीमे इंटरनेट के लिए बढ़िया।')} />
        <Toggle checked={health.dmOptIn} onChange={async (v) => { setHealth({ ...health, dmOptIn: v }); await api.put('/profile', { dmOptIn: v }); await refreshMe(); }} label={t('Allow private messages from community members', 'समुदाय सदस्यों से निजी संदेश की अनुमति')} desc={t('Off by default. Doctors you\'ve booked can always message you.', 'डिफ़ॉल्ट रूप से बंद। आपके बुक किए डॉक्टर हमेशा संदेश भेज सकते हैं।')} />
      </Card>

      {user!.role === 'USER' && (
        <Card className="space-y-4 p-6">
          <h2 className="text-xl font-bold">{t('Health profile', 'स्वास्थ्य प्रोफ़ाइल')}</h2>
          <div>
            <span className="label">{t('Life stage', 'जीवन पड़ाव')}</span>
            <div className="flex flex-wrap gap-2">
              {STAGES.map((s) => <button key={s.id} onClick={() => setHealth({ ...health, lifeStage: s.id })} className={clsx('chip', health.lifeStage === s.id && 'chip-on')}>{s.emoji} {s[lang]}</button>)}
            </div>
          </div>
          <div>
            <span className="label">{t('Conditions', 'स्थितियाँ')}</span>
            <div className="flex flex-wrap gap-2">
              {CONDITIONS.map((c) => (
                <button key={c.id} onClick={() => setHealth({ ...health, conditions: health.conditions.includes(c.id) ? health.conditions.filter((x) => x !== c.id) : [...health.conditions, c.id] })} className={clsx('chip', health.conditions.includes(c.id) && 'chip-on')}>
                  {health.conditions.includes(c.id) && <Check className="size-3.5" />}{c[lang]}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t('Age', 'उम्र')}><input className="field" type="number" min={8} max={100} value={health.age} onChange={(e) => setHealth({ ...health, age: e.target.value === '' ? '' : Number(e.target.value) })} /></Field>
            <Field label={t('Usual cycle (days)', 'सामान्य चक्र (दिन)')}><input className="field" type="number" min={15} max={90} value={health.cycleLength} onChange={(e) => setHealth({ ...health, cycleLength: Number(e.target.value) })} /></Field>
            <Field label={t('Period length (days)', 'पीरियड (दिन)')}><input className="field" type="number" min={1} max={15} value={health.periodLength} onChange={(e) => setHealth({ ...health, periodLength: Number(e.target.value) })} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t('State', 'राज्य')}>
              <select className="field" value={health.state} onChange={(e) => setHealth({ ...health, state: e.target.value })}><option value="">—</option>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
            <Field label={t('District', 'ज़िला')}><input className="field" value={health.district} onChange={(e) => setHealth({ ...health, district: e.target.value })} /></Field>
            <Field label={t('City / village', 'शहर / गाँव')}><input className="field" value={health.city} onChange={(e) => setHealth({ ...health, city: e.target.value })} /></Field>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span>{t('Area:', 'क्षेत्र:')} <b>{{ URBAN: t('Urban', 'शहरी'), RURAL: t('Rural', 'ग्रामीण'), UNKNOWN: t('Not detected', 'पहचाना नहीं') }[health.areaType]}</b></span>
            <Button size="sm" variant="secondary" icon={<LocateFixed className="size-4" />} onClick={() => navigator.geolocation?.getCurrentPosition(async (pos) => {
              const r = await api.post<{ geo: { areaType: AreaType; city: string | null; district: string | null; state: string | null } }>('/profile/locate', { lat: pos.coords.latitude, lng: pos.coords.longitude });
              setHealth((h) => ({ ...h, lat: pos.coords.latitude, lng: pos.coords.longitude, areaType: r.geo.areaType !== 'UNKNOWN' ? r.geo.areaType : h.areaType, city: r.geo.city ?? h.city, district: r.geo.district ?? h.district, state: r.geo.state ?? h.state }));
            })}>{t('Re-detect from location', 'लोकेशन से दोबारा पहचानें')}</Button>
          </div>
          <Button onClick={saveHealth} loading={busy === 'health'} icon={<Save className="size-4" />}>{t('Save health profile', 'स्वास्थ्य प्रोफ़ाइल सहेजें')}</Button>
        </Card>
      )}

      <Card className="space-y-3 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold"><KeyRound className="size-5" />{t('Change password', 'पासवर्ड बदलें')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('Current password', 'वर्तमान पासवर्ड')}><input className="field" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
          <Field label={t('New password', 'नया पासवर्ड')}><input className="field" type="password" minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
        </div>
        <Button variant="secondary" loading={busy === 'pw'} disabled={!pw.current || pw.next.length < 8} onClick={async () => {
          setBusy('pw');
          try { await api.post('/auth/me/password', pw); setPw({ current: '', next: '' }); toast.success(t('Password changed', 'पासवर्ड बदला')); } catch (e) { toast.error((e as Error).message); } finally { setBusy(null); }
        }}>{t('Update password', 'पासवर्ड अपडेट करें')}</Button>
      </Card>

      <Card className="space-y-3 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold"><ShieldCheck className="size-5 text-teal-700" />{t('Your data, your control', 'आपका डेटा, आपका नियंत्रण')}</h2>
        <p className="text-sm text-muted">{t('Vijayaa never sells your data. Your health logs are visible only to you and to doctors you explicitly share a report with.', 'विजया आपका डेटा कभी नहीं बेचता। आपके स्वास्थ्य लॉग सिर्फ़ आपको और उन डॉक्टरों को दिखते हैं जिनके साथ आप रिपोर्ट साझा करती हैं।')}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={<Download className="size-4" />} onClick={() => download('/auth/me/export', 'vijayaa-my-data.json').catch((e) => toast.error(e.message))}>{t('Download my data', 'मेरा डेटा डाउनलोड करें')}</Button>
          <Button variant="danger" icon={<Trash2 className="size-4" />} onClick={() => setDel(true)}>{t('Delete my account', 'मेरा खाता मिटाएँ')}</Button>
        </div>
      </Card>

      <Modal open={del} onClose={() => setDel(false)} title={t('Delete account?', 'खाता मिटाएँ?')}>
        <p className="text-sm">{t('This permanently deletes your profile, logs, chats, posts and appointments. This cannot be undone.', 'इससे आपकी प्रोफ़ाइल, लॉग, चैट, पोस्ट और अपॉइंटमेंट स्थायी रूप से मिट जाएँगे। इसे वापस नहीं किया जा सकता।')}</p>
        <Field label={t('Enter your password to confirm', 'पुष्टि के लिए पासवर्ड डालें')}><input className="field mt-3" type="password" value={delPw} onChange={(e) => setDelPw(e.target.value)} /></Field>
        <ErrorNote error={error} />
        <Button className="mt-4 w-full" variant="danger" disabled={!delPw} onClick={async () => {
          try {
            await api.del('/auth/me', { password: delPw });
            disconnectSocket();
            setUser(null);
            qc.clear();
            nav('/');
          } catch (e) { setError(e); }
        }}>{t('Permanently delete', 'स्थायी रूप से मिटाएँ')}</Button>
      </Modal>
    </div>
  );
}
