import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { api } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Button, Card, ErrorNote, Field } from '../../components/ui';
import { LotusMark } from '../../components/Logo';
import type { User } from '../../lib/types';

const DEMOS = [
  { email: 'priya@demo.vijayaa.app', en: 'Priya — urban user with PCOS', hi: 'प्रिया — शहरी, PCOS' },
  { email: 'sunita@demo.vijayaa.app', en: 'Sunita — rural user, Hindi', hi: 'सुनीता — ग्रामीण, हिंदी' },
  { email: 'dr.anjali@demo.vijayaa.app', en: 'Dr. Anjali — gynaecologist', hi: 'डॉ. अंजलि — स्त्री रोग विशेषज्ञ' },
  { email: 'asha@demo.vijayaa.app', en: 'Sarita — ASHA worker', hi: 'सरिता — आशा कार्यकर्ता' },
  { email: 'volunteer@demo.vijayaa.app', en: 'Rahul — volunteer', hi: 'राहुल — स्वयंसेवक' },
  { email: 'admin@demo.vijayaa.app', en: 'Admin', hi: 'एडमिन' },
];

export default function Login() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const { setUser, setUnread } = useApp();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function submit(e?: React.FormEvent, creds?: { email: string; password: string }) {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const r = await api.post<{ user: User }>('/auth/login', creds ?? { email, password });
      setUser(r.user);
      const me = await api.get<{ unreadNotifications: number }>('/auth/me');
      setUnread(me.unreadNotifications);
      const next = params.get('next');
      const home = r.user.role === 'DOCTOR' ? '/doctor' : r.user.role === 'ASHA' ? '/asha-portal' : r.user.role === 'ADMIN' ? '/admin' : '/home';
      nav(next ?? (r.user.onboarded ? home : '/onboarding'), { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-2">
      <Card className="p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <LotusMark size={44} />
          <div>
            <h1 className="text-3xl font-bold">{t('Welcome back', 'फिर से स्वागत है')}</h1>
            <p className="text-muted">{t('Log in to your Vijayaa account', 'अपने विजया खाते में लॉग इन करें')}</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('Email', 'ईमेल')}>
            <input className="field" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label={t('Password', 'पासवर्ड')}>
            <input className="field" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <ErrorNote error={error} />
          <Button type="submit" loading={loading} className="w-full" icon={<LogIn className="size-4" />}>
            {t('Log in', 'लॉग इन')}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          {t('New to Vijayaa?', 'विजया पर नई हैं?')}{' '}
          <Link to="/signup" className="font-bold text-teal-700">
            {t('Create a free account', 'मुफ़्त खाता बनाएँ')}
          </Link>
        </p>
      </Card>

      <div className="space-y-4">
        <Card className="p-6">
          <div className="font-display text-xl font-bold">{t('Try a demo account', 'डेमो खाता आज़माएँ')}</div>
          <p className="mt-1 text-sm text-muted">{t('Explore Vijayaa from different perspectives. Password for all:', 'अलग-अलग नज़रिए से विजया देखें। सबका पासवर्ड:')} <code className="rounded bg-sand px-1.5 py-0.5 font-bold">Vijayaa@123</code></p>
          <div className="mt-4 grid gap-2">
            {DEMOS.map((d) => (
              <button key={d.email} disabled={loading} onClick={() => submit(undefined, { email: d.email, password: 'Vijayaa@123' })} className="flex items-center justify-between rounded-xl border border-line bg-cream px-4 py-2.5 text-left hover:border-teal-200 hover:bg-teal-50">
                <span className="text-sm font-bold">{lang === 'hi' ? d.hi : d.en}</span>
                <span className="text-xs text-muted">{d.email}</span>
              </button>
            ))}
          </div>
        </Card>
        <p className="px-2 text-sm text-muted">{t('You can also talk to Sakhi, read lessons, browse the community and find care without an account.', 'आप बिना खाते के भी सखी से बात कर सकती हैं, पाठ पढ़ सकती हैं, समुदाय देख सकती हैं और देखभाल खोज सकती हैं।')}</p>
      </div>
    </div>
  );
}
