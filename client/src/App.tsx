import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Spinner } from './components/ui';
import { api } from './lib/api';
import { useApp } from './store/app';
import type { Role, User } from './lib/types';

import Landing from './pages/Landing';
const Login = lazy(() => import('./pages/auth/Login'));
const Signup = lazy(() => import('./pages/auth/Signup'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const Home = lazy(() => import('./pages/Home'));
const Track = lazy(() => import('./pages/track/Track'));
const DailyLog = lazy(() => import('./pages/track/DailyLog'));
const Insights = lazy(() => import('./pages/track/Insights'));
const Reports = lazy(() => import('./pages/track/Reports'));
const Sakhi = lazy(() => import('./pages/Sakhi'));
const Learn = lazy(() => import('./pages/learn/Learn'));
const ModulePage = lazy(() => import('./pages/learn/ModulePage'));
const ArticlePage = lazy(() => import('./pages/learn/ArticlePage'));
const Myths = lazy(() => import('./pages/learn/Myths'));
const Wellness = lazy(() => import('./pages/wellness/Wellness'));
const ExercisePlayer = lazy(() => import('./pages/wellness/ExercisePlayer'));
const Relief = lazy(() => import('./pages/wellness/Relief'));
const Creative = lazy(() => import('./pages/wellness/Creative'));
const FindCare = lazy(() => import('./pages/care/FindCare'));
const Doctors = lazy(() => import('./pages/care/Doctors'));
const DoctorDetail = lazy(() => import('./pages/care/DoctorDetail'));
const Appointments = lazy(() => import('./pages/care/Appointments'));
const Consult = lazy(() => import('./pages/care/Consult'));
const Rural = lazy(() => import('./pages/care/Rural'));
const Community = lazy(() => import('./pages/community/Community'));
const PostPage = lazy(() => import('./pages/community/PostPage'));
const Ask = lazy(() => import('./pages/community/Ask'));
const Messages = lazy(() => import('./pages/Messages'));
const Outreach = lazy(() => import('./pages/outreach/Outreach'));
const EventPage = lazy(() => import('./pages/outreach/EventPage'));
const PadRequest = lazy(() => import('./pages/outreach/PadRequest'));
const DoctorPortal = lazy(() => import('./pages/portals/DoctorPortal'));
const SharedReport = lazy(() => import('./pages/portals/SharedReport'));
const AshaPortal = lazy(() => import('./pages/portals/AshaPortal'));
const Admin = lazy(() => import('./pages/portals/Admin'));
const Settings = lazy(() => import('./pages/Settings'));
const Feedback = lazy(() => import('./pages/Feedback'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, ready } = useApp();
  const loc = useLocation();
  if (!ready) return <Spinner />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (user.role === 'USER' && !user.onboarded && loc.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />;
  if (roles && !roles.includes(user.role) && user.role !== 'ADMIN') return <Navigate to="/home" replace />;
  return <>{children}</>;
}

function GuestOnly({ children }: { children: ReactNode }) {
  const { user, ready } = useApp();
  const [params] = useSearchParams();
  if (!ready) return <Spinner />;
  if (user) return <Navigate to={params.get('next') ?? '/home'} replace />;
  return <>{children}</>;
}

function ExercisesRedirect() {
  const [p] = useSearchParams();
  return <Navigate to={`/wellness${p.get('for') ? `?for=${p.get('for')}` : ''}`} replace />;
}

export default function App() {
  const { setUser, setReady, setUnread, lang } = useApp();

  useEffect(() => {
    api
      .get<{ user: User; unreadNotifications: number }>('/auth/me')
      .then((r) => {
        setUser(r.user);
        setUnread(r.unreadNotifications);
      })
      .catch(() => setUser(null))
      .finally(setReady);
  }, [setUser, setReady, setUnread]);

  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  }, [lang]);

  return (
    <Suspense fallback={<Spinner className="min-h-[50vh]" />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
          <Route path="/onboarding" element={<RequireAuth><Onboarding /></RequireAuth>} />

          <Route path="/home" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/track" element={<RequireAuth><Track /></RequireAuth>} />
          <Route path="/track/log" element={<RequireAuth><DailyLog /></RequireAuth>} />
          <Route path="/track/log/:date" element={<RequireAuth><DailyLog /></RequireAuth>} />
          <Route path="/insights" element={<RequireAuth><Insights /></RequireAuth>} />
          <Route path="/reports" element={<RequireAuth><Reports /></RequireAuth>} />

          <Route path="/sakhi" element={<Sakhi />} />

          <Route path="/learn" element={<Learn />} />
          <Route path="/learn/myths" element={<Myths />} />
          <Route path="/learn/article/:slug" element={<ArticlePage />} />
          <Route path="/learn/:slug" element={<ModulePage />} />

          <Route path="/wellness" element={<Wellness />} />
          <Route path="/wellness/relief" element={<Relief />} />
          <Route path="/wellness/create" element={<Creative />} />
          <Route path="/wellness/mindfulness" element={<Navigate to="/wellness?kind=MINDFULNESS" replace />} />
          <Route path="/wellness/cbt" element={<Navigate to="/wellness?kind=CBT" replace />} />
          <Route path="/exercises" element={<ExercisesRedirect />} />
          <Route path="/exercises/:slug" element={<ExercisePlayer />} />

          <Route path="/care" element={<FindCare />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:id" element={<DoctorDetail />} />
          <Route path="/appointments" element={<RequireAuth><Appointments /></RequireAuth>} />
          <Route path="/consult/:id" element={<RequireAuth><Consult /></RequireAuth>} />
          <Route path="/rural" element={<Rural />} />

          <Route path="/community" element={<Community />} />
          <Route path="/community/:id" element={<PostPage />} />
          <Route path="/ask" element={<Ask />} />
          <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />
          <Route path="/messages/:id" element={<RequireAuth><Messages /></RequireAuth>} />

          <Route path="/outreach" element={<Outreach />} />
          <Route path="/outreach/events/:id" element={<EventPage />} />
          <Route path="/outreach/request" element={<RequireAuth><PadRequest /></RequireAuth>} />

          <Route path="/doctor" element={<RequireAuth roles={['DOCTOR']}><DoctorPortal /></RequireAuth>} />
          <Route path="/doctor/reports/:id" element={<RequireAuth roles={['DOCTOR']}><SharedReport /></RequireAuth>} />
          <Route path="/asha-portal" element={<RequireAuth roles={['ASHA']}><AshaPortal /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth roles={['ADMIN']}><Admin /></RequireAuth>} />

          <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
