import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, HandHeart, Stethoscope, HeartHandshake, UserPlus } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Button, Card, ErrorNote, Field } from '../../components/ui';
import { INDIAN_STATES, SPECIALIZATIONS } from '../../lib/constants';
import type { Role, User } from '../../lib/types';

export default function Signup() {
  const t = useT();
  const { lang, setUser } = useApp();
  const nav = useNavigate();
  const [role, setRole] = useState<Exclude<Role, 'ADMIN'>>('USER');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', language: lang });
  const [doc, setDoc] = useState({ specialization: 'Gynaecologist', qualifications: '', experienceYrs: 5, languages: 'Hindi, English', clinicName: '', address: '', city: '', state: 'Uttar Pradesh', fee: 300, bio: '' });
  const [asha, setAsha] = useState({ village: '', district: '', state: 'Uttar Pradesh', role: 'ASHA' });
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const roles = [
    { id: 'USER' as const, icon: Heart, title: t('For myself', 'अपने लिए'), desc: t('Track, learn, get support', 'ट्रैक करें, सीखें, सहायता पाएँ') },
    { id: 'VOLUNTEER' as const, icon: HandHeart, title: t('Volunteer', 'स्वयंसेवक'), desc: t('Pad drives & sessions', 'पैड ड्राइव और सत्र') },
    { id: 'DOCTOR' as const, icon: Stethoscope, title: t('Doctor / Expert', 'डॉक्टर / विशेषज्ञ'), desc: t('Consult & answer', 'परामर्श और जवाब') },
    { id: 'ASHA' as const, icon: HeartHandshake, title: t('ASHA / ANM', 'आशा / ANM'), desc: t('Connect your village', 'अपने गाँव को जोड़ें') },
  ];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!agree) {
      setError(new Error(t('Please accept the privacy note to continue.', 'आगे बढ़ने के लिए गोपनीयता नोट स्वीकार करें।')));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const body: Record<string, unknown> = { ...form, role, phone: form.phone || undefined };
      if (role === 'DOCTOR') body.doctor = { ...doc, languages: doc.languages.split(',').map((s) => s.trim()).filter(Boolean), bio: doc.bio || undefined };
      if (role === 'ASHA') body.asha = asha;
      const r = await api.post<{ user: User }>('/auth/signup', body);
      setUser(r.user);
      nav(role === 'USER' ? '/onboarding' : role === 'DOCTOR' ? '/doctor' : role === 'ASHA' ? '/asha-portal' : '/outreach', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="p-6 sm:p-8">
        <h1 className="text-3xl font-bold">{t('Join Vijayaa', 'विजया से जुड़ें')}</h1>
        <p className="mt-1 text-muted">{t('Free forever for core features. Takes less than a minute.', 'मुख्य सुविधाएँ हमेशा मुफ़्त। एक मिनट से कम लगता है।')}</p>

        <div className="mt-6">
          <span className="label">{t('I am joining as', 'मैं जुड़ रही/रहा हूँ')}</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {roles.map((r) => (
              <button key={r.id} type="button" onClick={() => setRole(r.id)} className={clsx('rounded-2xl border p-3 text-left transition', role === r.id ? 'border-teal-700 bg-teal-50 ring-2 ring-teal-100' : 'border-line bg-white hover:border-teal-200')}>
                <r.icon className={clsx('size-5', role === r.id ? 'text-teal-700' : 'text-muted')} />
                <div className="mt-1.5 text-sm font-bold">{r.title}</div>
                <div className="text-xs text-muted">{r.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('Your name', 'आपका नाम')}>
              <input className="field" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={role === 'DOCTOR' ? 'Dr. …' : ''} />
            </Field>
            <Field label={t('Preferred language', 'पसंदीदा भाषा')}>
              <select className="field" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as 'en' | 'hi' })}>
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
              </select>
            </Field>
            <Field label={t('Email', 'ईमेल')}>
              <input className="field" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label={t('Password', 'पासवर्ड')} hint={t('At least 8 characters', 'कम से कम 8 अक्षर')}>
              <input className="field" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </Field>
            {(role === 'ASHA' || role === 'VOLUNTEER' || role === 'DOCTOR') && (
              <Field label={t('Phone', 'फ़ोन')} hint={role === 'ASHA' ? t('Shown to women in your district who request a call-back', 'आपके ज़िले में कॉल-बैक माँगने वाली महिलाओं को दिखेगा') : t('Optional', 'वैकल्पिक')}>
                <input className="field" type="tel" required={role === 'ASHA'} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
            )}
          </div>

          {role === 'DOCTOR' && (
            <div className="rounded-2xl bg-sand/60 p-4">
              <div className="mb-3 font-bold">{t('Professional details (verified by our team)', 'व्यावसायिक विवरण (हमारी टीम द्वारा सत्यापित)')}</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t('Specialisation', 'विशेषज्ञता')}>
                  <select className="field" value={doc.specialization} onChange={(e) => setDoc({ ...doc, specialization: e.target.value })}>
                    {Object.entries(SPECIALIZATIONS).map(([k, v]) => (
                      <option key={k} value={k}>{v[lang]}</option>
                    ))}
                  </select>
                </Field>
                <Field label={t('Qualifications', 'योग्यता')}>
                  <input className="field" required value={doc.qualifications} onChange={(e) => setDoc({ ...doc, qualifications: e.target.value })} placeholder="MBBS, MS (OBG)" />
                </Field>
                <Field label={t('Years of experience', 'अनुभव (वर्ष)')}>
                  <input className="field" type="number" min={0} max={60} value={doc.experienceYrs} onChange={(e) => setDoc({ ...doc, experienceYrs: Number(e.target.value) })} />
                </Field>
                <Field label={t('Languages (comma separated)', 'भाषाएँ (कॉमा से अलग)')}>
                  <input className="field" value={doc.languages} onChange={(e) => setDoc({ ...doc, languages: e.target.value })} />
                </Field>
                <Field label={t('Clinic / hospital', 'क्लिनिक / अस्पताल')}>
                  <input className="field" required value={doc.clinicName} onChange={(e) => setDoc({ ...doc, clinicName: e.target.value })} />
                </Field>
                <Field label={t('Consult fee (₹, 0 = free)', 'परामर्श शुल्क (₹, 0 = मुफ़्त)')}>
                  <input className="field" type="number" min={0} value={doc.fee} onChange={(e) => setDoc({ ...doc, fee: Number(e.target.value) })} />
                </Field>
                <Field label={t('Address', 'पता')}>
                  <input className="field" required value={doc.address} onChange={(e) => setDoc({ ...doc, address: e.target.value })} />
                </Field>
                <Field label={t('City', 'शहर')}>
                  <input className="field" required value={doc.city} onChange={(e) => setDoc({ ...doc, city: e.target.value })} />
                </Field>
                <Field label={t('State', 'राज्य')}>
                  <select className="field" value={doc.state} onChange={(e) => setDoc({ ...doc, state: e.target.value })}>
                    {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Field>
              </div>
            </div>
          )}

          {role === 'ASHA' && (
            <div className="rounded-2xl bg-sand/60 p-4">
              <div className="mb-3 font-bold">{t('Where do you work?', 'आप कहाँ काम करती हैं?')}</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t('Role', 'भूमिका')}>
                  <select className="field" value={asha.role} onChange={(e) => setAsha({ ...asha, role: e.target.value })}>
                    <option value="ASHA">ASHA</option>
                    <option value="ANM">ANM</option>
                    <option value="AWW">{t('Anganwadi worker', 'आंगनवाड़ी कार्यकर्ता')}</option>
                  </select>
                </Field>
                <Field label={t('Village / block', 'गाँव / ब्लॉक')}>
                  <input className="field" required value={asha.village} onChange={(e) => setAsha({ ...asha, village: e.target.value })} />
                </Field>
                <Field label={t('District', 'ज़िला')}>
                  <input className="field" required value={asha.district} onChange={(e) => setAsha({ ...asha, district: e.target.value })} />
                </Field>
                <Field label={t('State', 'राज्य')}>
                  <select className="field" value={asha.state} onChange={(e) => setAsha({ ...asha, state: e.target.value })}>
                    {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Field>
              </div>
            </div>
          )}

          <label className="flex items-start gap-3 rounded-xl bg-teal-50/60 p-3 text-sm">
            <input type="checkbox" className="mt-1 size-4 accent-teal-700" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>
              {t(
                'I understand Vijayaa provides health education and support, not medical diagnosis. My health data is private, I can post anonymously, and I can export or delete my data anytime.',
                'मैं समझती/समझता हूँ कि विजया स्वास्थ्य शिक्षा और सहायता देता है, चिकित्सा निदान नहीं। मेरा स्वास्थ्य डेटा निजी है, मैं गुमनाम पोस्ट कर सकती/सकता हूँ, और कभी भी अपना डेटा निकाल या मिटा सकती/सकता हूँ।',
              )}
            </span>
          </label>

          <ErrorNote error={error} />
          <Button type="submit" loading={loading} className="w-full" size="lg" icon={<UserPlus className="size-5" />}>
            {t('Create my account', 'मेरा खाता बनाएँ')}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          {t('Already have an account?', 'पहले से खाता है?')}{' '}
          <Link to="/login" className="font-bold text-teal-700">
            {t('Log in', 'लॉग इन')}
          </Link>
        </p>
      </Card>
    </div>
  );
}
