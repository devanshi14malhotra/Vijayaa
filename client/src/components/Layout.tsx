import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  Bell, Home, CalendarHeart, MessageCircleHeart, Stethoscope, Menu, X, BookOpen, Users, HeartHandshake, MapPin, Sparkles, LifeBuoy,
  Settings, LogOut, LayoutDashboard, Shield, ClipboardList, FileText, MessagesSquare, HelpCircle, Languages, WifiOff, Leaf, CalendarClock, Phone,
} from 'lucide-react';
import clsx from 'clsx';
import { Logo } from './Logo';
import { Avatar, Toaster, toast } from './ui';
import { useApp, useT } from '../store/app';
import { api } from '../lib/api';
import { connectSocket, disconnectSocket } from '../lib/socket';
import { flushQueue } from '../lib/offline';
import type { Notification } from '../lib/types';

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

export function LangToggle({ compact }: { compact?: boolean }) {
  const { lang, setLang, user, setUser } = useApp();
  const next = lang === 'en' ? 'hi' : 'en';
  return (
    <button
      onClick={async () => {
        setLang(next);
        if (user) {
          try {
            const r = await api.patch<{ user: typeof user }>('/auth/me', { language: next });
            setUser(r.user);
          } catch {
            /* keep local choice */
          }
        }
      }}
      className={clsx('inline-flex items-center gap-1.5 rounded-full border border-line bg-white font-bold text-ink transition hover:border-teal-200 hover:bg-teal-50', compact ? 'h-9 px-2.5 text-sm' : 'h-10 px-3.5 text-sm')}
      aria-label="Switch language / भाषा बदलें"
    >
      <Languages className="size-4 text-teal-700" />
      {lang === 'en' ? 'हिंदी' : 'English'}
    </button>
  );
}

function NotificationsBell() {
  const t = useT();
  const { unread, setUnread, lang } = useApp();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const nav = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    api.get<{ notifications: Notification[] }>('/track/notifications').then((r) => setItems(r.notifications)).catch(() => {});
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative grid size-10 place-items-center rounded-full border border-line bg-white hover:bg-teal-50" aria-label={t('Notifications', 'सूचनाएँ')}>
        <Bell className="size-[18px] text-ink" />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="animate-fade-up absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="font-bold">{t('Notifications', 'सूचनाएँ')}</span>
            {unread > 0 && (
              <button
                className="text-xs font-bold text-teal-700"
                onClick={async () => {
                  await api.post('/track/notifications/read');
                  setUnread(0);
                  setItems((xs) => xs.map((x) => ({ ...x, read: true })));
                }}
              >
                {t('Mark all read', 'सब पढ़ा हुआ करें')}
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 && <div className="px-4 py-8 text-center text-sm text-muted">{t('You\'re all caught up 🌸', 'कोई नई सूचना नहीं 🌸')}</div>}
            {items.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  setOpen(false);
                  if (n.link) nav(n.link);
                }}
                className={clsx('block w-full border-b border-line/60 px-4 py-3 text-left hover:bg-cream', !n.read && 'bg-teal-50/50')}
              >
                <div className="text-sm font-bold">{n.title}</div>
                <div className="text-sm text-muted">{n.body}</div>
                <div className="mt-0.5 text-[11px] text-muted">{new Date(n.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const t = useT();
  const { user, setUser } = useApp();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const qc = useQueryClient();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  if (!user) return null;
  const links: { to: string; icon: ReactNode; label: string; show: boolean }[] = [
    { to: '/doctor', icon: <Stethoscope className="size-4" />, label: t('Doctor portal', 'डॉक्टर पोर्टल'), show: user.role === 'DOCTOR' },
    { to: '/asha-portal', icon: <HeartHandshake className="size-4" />, label: t('ASHA portal', 'आशा पोर्टल'), show: user.role === 'ASHA' },
    { to: '/admin', icon: <Shield className="size-4" />, label: t('Admin', 'एडमिन'), show: user.role === 'ADMIN' },
    { to: '/reports', icon: <FileText className="size-4" />, label: t('Health reports', 'हेल्थ रिपोर्ट'), show: user.role === 'USER' },
    { to: '/appointments', icon: <CalendarClock className="size-4" />, label: t('Appointments', 'अपॉइंटमेंट'), show: true },
    { to: '/messages', icon: <MessagesSquare className="size-4" />, label: t('Messages', 'संदेश'), show: true },
    { to: '/settings', icon: <Settings className="size-4" />, label: t('Settings & privacy', 'सेटिंग्स और गोपनीयता'), show: true },
  ];
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full border border-line bg-white p-1 pr-3 hover:bg-teal-50" aria-label="Account menu">
        <Avatar name={user.name} color={user.avatarColor} size={32} />
        <span className="hidden max-w-28 truncate text-sm font-bold lg:block">{user.name.split(' ')[0]}</span>
      </button>
      {open && (
        <div className="animate-fade-up absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-lift">
          <div className="px-3 py-2.5">
            <div className="font-bold">{user.name}</div>
            <div className="truncate text-xs text-muted">{user.email}</div>
            <div className="mt-1 text-xs text-muted">
              {t('Community name:', 'समुदाय नाम:')} <span className="font-semibold text-teal-700">{user.alias}</span>
            </div>
          </div>
          {links
            .filter((l) => l.show)
            .map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-cream">
                {l.icon}
                {l.label}
              </Link>
            ))}
          <button
            onClick={async () => {
              await api.post('/auth/logout').catch(() => {});
              disconnectSocket();
              setUser(null);
              qc.clear();
              nav('/');
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            <LogOut className="size-4" />
            {t('Log out', 'लॉग आउट')}
          </button>
        </div>
      )}
    </div>
  );
}

function SosButton() {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed bottom-24 right-4 z-40 flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-2.5 text-sm font-bold text-white shadow-lift hover:bg-red-700 sm:bottom-6" aria-label={t('Emergency help', 'आपातकालीन मदद')}>
        <LifeBuoy className="size-4" />
        {t('Help', 'मदद')}
      </button>
      {open && (
        <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-ink/40 sm:items-center" onClick={() => setOpen(false)}>
          <div className="animate-fade-up w-full max-w-sm rounded-t-3xl bg-cream p-5 shadow-lift sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-2xl font-bold">{t('Get help now', 'अभी मदद लें')}</h2>
              <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-1.5 hover:bg-sand">
                <X className="size-5" />
              </button>
            </div>
            <div className="space-y-2">
              {[
                ['112', t('Emergency (police, fire, medical)', 'आपातकाल (पुलिस, आग, चिकित्सा)')],
                ['108', t('Ambulance', 'एम्बुलेंस')],
                ['14416', t('Tele-MANAS — mental health, 24×7', 'टेली-मानस — मानसिक स्वास्थ्य, 24×7')],
                ['181', t('Women helpline', 'महिला हेल्पलाइन')],
                ['104', t('Health advice helpline', 'स्वास्थ्य सलाह हेल्पलाइन')],
              ].map(([n, label]) => (
                <a key={n} href={`tel:${n}`} className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 hover:border-red-200 hover:bg-red-50">
                  <span className="text-sm font-semibold">{label}</span>
                  <span className="flex items-center gap-1.5 text-lg font-extrabold text-red-700">
                    <Phone className="size-4" />
                    {n}
                  </span>
                </a>
              ))}
            </div>
            <Link to="/care" onClick={() => setOpen(false)} className="mt-3 flex items-center justify-center gap-2 rounded-full bg-teal-700 py-3 font-bold text-white">
              <MapPin className="size-4" /> {t('Find nearest hospital', 'नज़दीकी अस्पताल खोजें')}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

export function Layout() {
  const t = useT();
  const { user, lowData, setUnread } = useApp();
  const online = useOnline();
  const loc = useLocation();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => setDrawer(false), [loc.pathname]);
  useEffect(() => {
    document.body.classList.toggle('low-data', lowData);
  }, [lowData]);

  // Realtime notifications + offline sync
  useEffect(() => {
    if (!user) return;
    const s = connectSocket();
    const onN = (n: Notification) => {
      setUnread(useApp.getState().unread + 1);
      toast.info(n.title);
    };
    s.on('notification', onN);
    return () => {
      s.off('notification', onN);
    };
  }, [user, setUnread]);
  useEffect(() => {
    if (online && user) flushQueue().then((n) => n > 0 && toast.success(t(`Synced ${n} offline log(s)`, `${n} ऑफ़लाइन लॉग सिंक हुए`)));
  }, [online, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const isUser = !user || user.role === 'USER';
  const main = [
    { to: user ? '/home' : '/', label: t('Home', 'होम'), icon: Home, end: true },
    { to: '/track', label: t('Tracker', 'ट्रैकर'), icon: CalendarHeart, show: isUser },
    { to: '/sakhi', label: t('Sakhi', 'सखी'), icon: MessageCircleHeart },
    { to: '/learn', label: t('Learn', 'सीखें'), icon: BookOpen },
    { to: '/wellness', label: t('Wellness', 'वेलनेस'), icon: Leaf },
    { to: '/care', label: t('Find Care', 'देखभाल खोजें'), icon: MapPin },
    { to: '/doctors', label: t('Doctors', 'डॉक्टर'), icon: Stethoscope },
    { to: '/community', label: t('Community', 'समुदाय'), icon: Users },
  ].filter((l) => l.show !== false);
  const more = [
    { to: '/ask', label: t('Ask an expert', 'विशेषज्ञ से पूछें'), icon: HelpCircle },
    { to: '/rural', label: t('Rural help & schemes', 'ग्रामीण मदद और योजनाएँ'), icon: HeartHandshake },
    { to: '/outreach', label: t('Volunteer & pad drives', 'स्वयंसेवा और पैड ड्राइव'), icon: Sparkles },
    { to: '/learn/myths', label: t('Myth vs Fact', 'मिथक बनाम तथ्य'), icon: ClipboardList },
    ...(user ? [{ to: '/insights', label: t('My insights', 'मेरी इनसाइट्स'), icon: LayoutDashboard }] : []),
    { to: '/feedback', label: t('Suggestions', 'सुझाव'), icon: MessagesSquare },
  ];
  const bottom = [
    { to: user ? '/home' : '/', label: t('Home', 'होम'), icon: Home },
    isUser ? { to: '/track', label: t('Track', 'ट्रैक'), icon: CalendarHeart } : { to: '/learn', label: t('Learn', 'सीखें'), icon: BookOpen },
    { to: '/sakhi', label: t('Sakhi', 'सखी'), icon: MessageCircleHeart },
    { to: '/care', label: t('Care', 'देखभाल'), icon: Stethoscope },
  ];

  return (
    <div className="min-h-dvh pb-20 sm:pb-0">
      {!online && (
        <div className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-ink px-4 py-1.5 text-xs font-semibold text-white">
          <WifiOff className="size-3.5" /> {t('You\'re offline — logs will sync when you reconnect.', 'आप ऑफ़लाइन हैं — कनेक्ट होने पर लॉग सिंक होंगे।')}
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Logo to={user ? '/home' : '/'} />
          <nav className="ml-4 hidden flex-1 items-center gap-0.5 xl:flex" aria-label="Main">
            {main.slice(1).map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => clsx('rounded-full px-3 py-2 text-sm font-bold transition', isActive ? 'bg-teal-700 text-white' : 'text-ink/80 hover:bg-teal-50 hover:text-teal-800')}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LangToggle compact />
            {user ? (
              <>
                <NotificationsBell />
                <UserMenu />
              </>
            ) : (
              <>
                <Link to="/login" className="hidden h-10 items-center rounded-full px-4 text-sm font-bold text-teal-800 hover:bg-teal-50 sm:inline-flex">
                  {t('Log in', 'लॉग इन')}
                </Link>
                <Link to="/signup" className="inline-flex h-10 items-center rounded-full bg-teal-700 px-4 text-sm font-bold text-white hover:bg-teal-800">
                  {t('Join free', 'मुफ़्त जुड़ें')}
                </Link>
              </>
            )}
            <button onClick={() => setDrawer(true)} className="grid size-10 place-items-center rounded-full border border-line bg-white xl:hidden" aria-label="Open menu">
              <Menu className="size-5" />
            </button>
          </div>
        </div>
        <div className="mx-auto hidden max-w-7xl gap-1 px-6 pb-2 xl:flex">
          {more.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold', isActive ? 'bg-saffron-100 text-saffron-600' : 'text-muted hover:text-teal-800')}>
              <l.icon className="size-3.5" />
              {l.label}
            </NavLink>
          ))}
        </div>
      </header>

      {drawer && (
        <div className="fixed inset-0 z-[900] bg-ink/40 xl:hidden" onClick={() => setDrawer(false)}>
          <aside className="animate-fade-up absolute right-0 top-0 h-full w-[86%] max-w-sm overflow-y-auto bg-cream p-4 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <Logo />
              <button onClick={() => setDrawer(false)} className="rounded-full p-2 hover:bg-sand" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <div className="space-y-0.5">
              {[...main, ...more].map((l) => (
                <NavLink key={l.to + l.label} to={l.to} className={({ isActive }) => clsx('flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold', isActive ? 'bg-teal-700 text-white' : 'hover:bg-white')}>
                  <l.icon className="size-5" />
                  {l.label}
                </NavLink>
              ))}
            </div>
            {!user && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link to="/login" className="rounded-full border border-line bg-white py-2.5 text-center font-bold">
                  {t('Log in', 'लॉग इन')}
                </Link>
                <Link to="/signup" className="rounded-full bg-teal-700 py-2.5 text-center font-bold text-white">
                  {t('Join free', 'मुफ़्त जुड़ें')}
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <Footer />
      <SosButton />

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur sm:hidden" aria-label="Bottom">
        <div className="grid grid-cols-5">
          {bottom.map((l) => (
            <NavLink key={l.to} to={l.to} end className={({ isActive }) => clsx('flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold', isActive ? 'text-teal-700' : 'text-muted')}>
              <l.icon className="size-[22px]" />
              {l.label}
            </NavLink>
          ))}
          <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold text-muted">
            <Menu className="size-[22px]" />
            {t('More', 'और')}
          </button>
        </div>
      </nav>
      <Toaster />
    </div>
  );
}

function Footer() {
  const t = useT();
  return (
    <footer className="mt-16 border-t border-line bg-sand/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted">
            {t('A menstrual & reproductive health companion for every stage of life — bridging digital care and real-world support across urban and rural India.', 'जीवन के हर चरण के लिए मासिक धर्म और प्रजनन स्वास्थ्य साथी — शहरी और ग्रामीण भारत में डिजिटल देखभाल और ज़मीनी सहायता को जोड़ता है।')}
          </p>
        </div>
        <div>
          <div className="mb-2 font-bold">{t('Explore', 'देखें')}</div>
          <ul className="space-y-1.5 text-sm text-muted">
            <li><Link to="/learn" className="hover:text-teal-700">{t('Learn hub', 'सीखें')}</Link></li>
            <li><Link to="/learn/myths" className="hover:text-teal-700">{t('Myth vs Fact', 'मिथक बनाम तथ्य')}</Link></li>
            <li><Link to="/wellness" className="hover:text-teal-700">{t('Wellness & exercises', 'वेलनेस और व्यायाम')}</Link></li>
            <li><Link to="/community" className="hover:text-teal-700">{t('Community', 'समुदाय')}</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-2 font-bold">{t('Get care', 'देखभाल पाएँ')}</div>
          <ul className="space-y-1.5 text-sm text-muted">
            <li><Link to="/doctors" className="hover:text-teal-700">{t('Consult a doctor', 'डॉक्टर से परामर्श')}</Link></li>
            <li><Link to="/care" className="hover:text-teal-700">{t('Find PHCs & ₹1 pads', 'PHC और ₹1 पैड खोजें')}</Link></li>
            <li><Link to="/rural" className="hover:text-teal-700">{t('ASHA didi & schemes', 'आशा दीदी और योजनाएँ')}</Link></li>
            <li><Link to="/outreach" className="hover:text-teal-700">{t('Volunteer', 'स्वयंसेवा')}</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-2 font-bold">{t('Important', 'ज़रूरी')}</div>
          <p className="text-sm text-muted">
            {t('Vijayaa offers education and support, not diagnosis. Always consult a qualified doctor for medical decisions. In an emergency call 112.', 'विजया शिक्षा और सहायता देता है, निदान नहीं। चिकित्सा निर्णयों के लिए हमेशा योग्य डॉक्टर से सलाह लें। आपातकाल में 112 पर कॉल करें।')}
          </p>
          <Link to="/feedback" className="mt-2 inline-block text-sm font-bold text-teal-700">
            {t('Share a suggestion →', 'सुझाव दें →')}
          </Link>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-muted">© {new Date().getFullYear()} Vijayaa · {t('Made with care in India', 'भारत में देखभाल के साथ बनाया गया')} 🌸</div>
    </footer>
  );
}
