import { Link, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarHeart, MessageCircleHeart, Stethoscope, MapPin, Users, BookOpen, Leaf, FileText, HeartHandshake, Package, Smartphone, Wifi, Mic, ShieldCheck, ArrowRight, Sparkles, Languages,
} from 'lucide-react';
import { useApp, useT } from '../store/app';
import { api } from '../lib/api';
import { LinkButton } from '../components/ui';

interface Impact {
  members: number;
  eventsHeld: number;
  padsDistributed: number;
  peopleReached: number;
  requestsFulfilled: number;
  consults: number;
  questionsAnswered: number;
  volunteers: number;
  lessonsCompleted: number;
}

function HeroArt() {
  // Abstract, culturally-inspired illustration: lotus, rangoli dots and three stages of life (circles).
  return (
    <svg viewBox="0 0 420 380" className="decor h-auto w-full max-w-md" aria-hidden>
      <defs>
        <radialGradient id="g1" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#FDE8C2" />
          <stop offset="100%" stopColor="#FFF8F0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="210" cy="180" r="175" fill="url(#g1)" />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <circle key={i} cx={210 + Math.cos(a) * 160} cy={180 + Math.sin(a) * 160} r={i % 2 ? 3 : 5} fill={i % 3 === 0 ? '#E8941F' : '#1F8A80'} opacity="0.55" />;
      })}
      <g transform="translate(210 205)">
        {[-60, -30, 0, 30, 60].map((r, i) => (
          <path key={r} d="M0 0 C 26 -40 26 -100 0 -130 C -26 -100 -26 -40 0 0 Z" transform={`rotate(${r})`} fill={i === 2 ? '#F5B841' : i % 2 ? '#E8853D' : '#DB2777'} opacity={i === 2 ? 1 : 0.88} stroke="#FFF8F0" strokeWidth="3" />
        ))}
        <ellipse cx="0" cy="8" rx="120" ry="18" fill="#0F5E5A" opacity="0.9" />
        <ellipse cx="0" cy="4" rx="90" ry="10" fill="#1F8A80" />
      </g>
      <g fontFamily="Manrope" fontWeight="800" fontSize="13">
        <g transform="translate(40 80)">
          <rect width="104" height="40" rx="20" fill="#fff" stroke="#EBDFCF" />
          <text x="52" y="25" textAnchor="middle" fill="#BE185D">🌱 Menarche</text>
        </g>
        <g transform="translate(290 60)">
          <rect width="96" height="40" rx="20" fill="#fff" stroke="#EBDFCF" />
          <text x="48" y="25" textAnchor="middle" fill="#0F5E5A">🌸 Cycles</text>
        </g>
        <g transform="translate(296 286)">
          <rect width="112" height="40" rx="20" fill="#fff" stroke="#EBDFCF" />
          <text x="56" y="25" textAnchor="middle" fill="#C97A12">🌞 Menopause</text>
        </g>
        <g transform="translate(20 280)">
          <rect width="108" height="40" rx="20" fill="#fff" stroke="#EBDFCF" />
          <text x="54" y="25" textAnchor="middle" fill="#1D4ED8">🤝 Supporters</text>
        </g>
      </g>
    </svg>
  );
}

export default function Landing() {
  const t = useT();
  const { user, ready } = useApp();
  const { data: impact } = useQuery({ queryKey: ['impact'], queryFn: () => api.get<Impact>('/outreach/impact') });
  if (ready && user) return <Navigate to="/home" replace />;

  const features = [
    { icon: CalendarHeart, color: 'bg-rose-50 text-rose-600', title: t('Cycle & symptom tracker', 'चक्र और लक्षण ट्रैकर'), text: t('Predictions, fertile window, PMS alerts and patterns — for periods, PCOS, pregnancy and menopause.', 'अनुमान, फ़र्टाइल विंडो, PMS अलर्ट और पैटर्न — पीरियड, PCOS, गर्भावस्था और मेनोपॉज़ के लिए।'), to: '/track' },
    { icon: MessageCircleHeart, color: 'bg-saffron-50 text-saffron-600', title: t('Sakhi, your AI companion', 'सखी, आपकी AI साथी'), text: t('Ask anything, privately, 24×7 — in Hindi or English, by typing or by voice.', 'कुछ भी पूछें, निजी रूप से, 24×7 — हिंदी या अंग्रेज़ी में, लिखकर या बोलकर।'), to: '/sakhi' },
    { icon: Stethoscope, color: 'bg-teal-50 text-teal-700', title: t('Doctors & video consults', 'डॉक्टर और वीडियो परामर्श'), text: t('Verified gynaecologists, endocrinologists and counsellors. Free consults for rural users.', 'सत्यापित स्त्री रोग विशेषज्ञ, एंडोक्राइनोलॉजिस्ट और काउंसलर। ग्रामीण उपयोगकर्ताओं के लिए मुफ़्त परामर्श।'), to: '/doctors' },
    { icon: MapPin, color: 'bg-sky-50 text-sky-700', title: t('Find care near you', 'पास में देखभाल खोजें'), text: t('PHCs, hospitals, pharmacies, ₹1 pad centres and pad banks on one map.', 'PHC, अस्पताल, दवा दुकानें, ₹1 पैड केंद्र और पैड बैंक एक नक्शे पर।'), to: '/care' },
    { icon: FileText, color: 'bg-violet-50 text-violet-700', title: t('Health reports', 'हेल्थ रिपोर्ट'), text: t('A clean PDF of your cycles and symptoms to share with any doctor — no more "I don\'t remember".', 'अपने चक्र और लक्षणों की PDF किसी भी डॉक्टर के साथ साझा करें — अब "याद नहीं" नहीं।'), to: '/reports' },
    { icon: Leaf, color: 'bg-green-50 text-green-700', title: t('Exercises & mental wellness', 'व्यायाम और मानसिक वेलनेस'), text: t('Yoga for cramps & PCOS, breathing, CBT tools, mindfulness and creative journaling.', 'ऐंठन और PCOS के लिए योग, साँस, CBT टूल, माइंडफ़ुलनेस और रचनात्मक डायरी।'), to: '/wellness' },
    { icon: BookOpen, color: 'bg-amber-50 text-amber-700', title: t('Learn without stigma', 'बिना झिझक सीखें'), text: t('Doctor-reviewed micro-lessons, quizzes and myth-busting in simple Hindi and English.', 'डॉक्टर द्वारा जाँचे छोटे पाठ, क्विज़ और मिथक-तोड़, आसान हिंदी और अंग्रेज़ी में।'), to: '/learn' },
    { icon: Users, color: 'bg-pink-50 text-pink-700', title: t('Safe community', 'सुरक्षित समुदाय'), text: t('Share anonymously, ask experts, and find people who understand.', 'गुमनाम रूप से साझा करें, विशेषज्ञों से पूछें, और समझने वाले लोग पाएँ।'), to: '/community' },
  ];

  return (
    <div className="-mt-2 space-y-20">
      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-fade-up">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-saffron-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-saffron-600">
            <Sparkles className="size-3.5" /> {t('Vijayaa means victory', 'विजया का अर्थ है विजय')}
          </div>
          <h1 className="text-[2.6rem] font-extrabold leading-[1.05] sm:text-6xl">
            {t('Your health companion for', 'आपकी स्वास्थ्य साथी,')} <span className="text-rose-500">{t('every stage', 'हर पड़ाव')}</span> {t('of life.', 'पर।')}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            {t(
              'From a girl\'s first period to menopause — track your cycle, talk to Sakhi, learn without shame, and reach doctors, ASHA didis and free pads, whether you live in a city or a village.',
              'बच्ची के पहले पीरियड से मेनोपॉज़ तक — अपना चक्र ट्रैक करें, सखी से बात करें, बिना शर्म सीखें, और डॉक्टर, आशा दीदी और मुफ़्त पैड तक पहुँचें, चाहे आप शहर में रहें या गाँव में।',
            )}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton to="/signup" size="lg" icon={<ArrowRight className="size-5" />}>
              {t('Start free', 'मुफ़्त शुरू करें')}
            </LinkButton>
            <LinkButton to="/sakhi" size="lg" variant="secondary" icon={<MessageCircleHeart className="size-5 text-rose-500" />}>
              {t('Talk to Sakhi — no signup', 'सखी से बात करें — बिना साइनअप')}
            </LinkButton>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-4 text-teal-600" /> {t('Private & anonymous', 'निजी और गुमनाम')}</span>
            <span className="inline-flex items-center gap-1.5"><Languages className="size-4 text-teal-600" /> {t('Hindi & English', 'हिंदी और अंग्रेज़ी')}</span>
            <span className="inline-flex items-center gap-1.5"><Wifi className="size-4 text-teal-600" /> {t('Works on slow internet', 'धीमे इंटरनेट पर भी')}</span>
          </div>
        </div>
        <div className="flex justify-center">
          <HeroArt />
        </div>
      </section>

      {/* The problem */}
      <section>
        <div className="mb-8 max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-saffron-600">{t('The silent crisis', 'ख़ामोश संकट')}</div>
          <h2 className="mt-1 text-3xl font-bold sm:text-4xl">{t('An information desert, and a healthcare gap', 'जानकारी का रेगिस्तान, और स्वास्थ्य सेवा की खाई')}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { n: '71%', c: 'text-rose-500', text: t('of girls in India know nothing about menstruation before their first period.', 'भारत में लड़कियों को पहले पीरियड से पहले मासिक धर्म की कोई जानकारी नहीं होती।') },
            { n: t('1 in 5', '5 में 1'), c: 'text-saffron-600', text: t('women don\'t understand their menopause symptoms — and many are told to "adjust".', 'महिलाएँ अपने मेनोपॉज़ लक्षण नहीं समझतीं — और कइयों से "एडजस्ट" करने को कहा जाता है।') },
            { n: '57%', c: 'text-teal-700', text: t('of Indian women are anaemic (NFHS-5), worsened by heavy periods and lack of care.', 'भारतीय महिलाएँ एनीमिया से पीड़ित हैं (NFHS-5), भारी पीरियड और देखभाल की कमी से और बिगड़ता है।') },
          ].map((s) => (
            <div key={s.n} className="card p-6">
              <div className={`font-display text-5xl font-extrabold ${s.c}`}>{s.n}</div>
              <p className="mt-2 text-muted">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="card bg-sand/50 p-6">
            <div className="font-display text-xl font-bold">{t('In cities', 'शहरों में')}</div>
            <p className="mt-1 text-muted">{t('Isolation, medical gaslighting, and fragmented support across apps, clinics and Google searches.', 'अकेलापन, डॉक्टरों द्वारा बात टालना, और ऐप, क्लिनिक और गूगल में बिखरी सहायता।')}</p>
          </div>
          <div className="card bg-saffron-50/60 p-6">
            <div className="font-display text-xl font-bold">{t('In villages', 'गाँवों में')}</div>
            <p className="mt-1 text-muted">{t('No specialists nearby, language barriers, low internet — and pads that are hard to find or afford.', 'पास में विशेषज्ञ नहीं, भाषा की दिक़्क़त, कम इंटरनेट — और पैड मिलना या ख़रीदना मुश्किल।')}</p>
          </div>
        </div>
      </section>

      {/* Two paths */}
      <section className="rounded-3xl bg-teal-800 p-6 text-white sm:p-10">
        <div className="max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-saffron-300">{t('How Vijayaa works', 'विजया कैसे काम करता है')}</div>
          <h2 className="mt-1 text-3xl font-bold text-white sm:text-4xl">{t('One platform, two paths, no one left behind', 'एक मंच, दो रास्ते, कोई पीछे न छूटे')}</h2>
          <p className="mt-2 text-teal-100">{t('Smart onboarding detects where you are and adapts automatically — you never have to call yourself "rural".', 'स्मार्ट ऑनबोर्डिंग आपकी जगह पहचानकर ख़ुद को ढाल लेती है — आपको ख़ुद को "ग्रामीण" कहने की ज़रूरत नहीं।')}</p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {[
            { title: t('Urban path', 'शहरी रास्ता'), icon: Smartphone, steps: [t('AI symptom tracker & insights', 'AI लक्षण ट्रैकर और इनसाइट्स'), t('Video telemedicine', 'वीडियो टेलीमेडिसिन'), t('Specialist network', 'विशेषज्ञ नेटवर्क')] },
            { title: t('Rural path', 'ग्रामीण रास्ता'), icon: Mic, steps: [t('Low-data mode that works offline', 'कम डेटा मोड जो ऑफ़लाइन चलता है'), t('Voice Sakhi in Hindi', 'हिंदी में आवाज़ से सखी'), t('ASHA didi & PHC connection', 'आशा दीदी और PHC से जुड़ाव')] },
          ].map((p) => (
            <div key={p.title} className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
              <div className="flex items-center gap-2 font-display text-xl font-bold">
                <p.icon className="size-5 text-saffron-300" /> {p.title}
              </div>
              <ol className="mt-3 space-y-2">
                {p.steps.map((s, i) => (
                  <li key={s} className="flex items-center gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-saffron-400 text-sm font-extrabold text-ink">{i + 1}</span>
                    <span className="font-semibold">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-col items-start gap-3 rounded-2xl bg-saffron-400 p-5 text-ink sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Package className="size-6" />
            <span className="font-bold">{t('Both paths lead to a personalised health report — and real pads, delivered by volunteers where they\'re needed most.', 'दोनों रास्ते एक व्यक्तिगत हेल्थ रिपोर्ट तक ले जाते हैं — और असली पैड, जो स्वयंसेवक ज़रूरत की जगह पहुँचाते हैं।')}</span>
          </div>
          <Link to="/outreach" className="shrink-0 rounded-full bg-ink px-4 py-2 text-sm font-bold text-white">
            {t('See pad drives', 'पैड ड्राइव देखें')}
          </Link>
        </div>
      </section>

      {/* Features */}
      <section>
        <div className="mb-8 max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-saffron-600">{t('Everything in one place', 'सब एक जगह')}</div>
          <h2 className="mt-1 text-3xl font-bold sm:text-4xl">{t('Digital care, physical action', 'डिजिटल देखभाल, ज़मीनी काम')}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Link key={f.title} to={f.to} className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className={`grid size-11 place-items-center rounded-xl ${f.color}`}>
                <f.icon className="size-5" />
              </div>
              <div className="mt-3 font-display text-lg font-bold leading-snug">{f.title}</div>
              <p className="mt-1 text-sm text-muted">{f.text}</p>
              <div className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-teal-700 opacity-0 transition group-hover:opacity-100">
                {t('Open', 'खोलें')} <ArrowRight className="size-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Everyone */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-saffron-600">{t('Inclusive by design', 'सबके लिए बना')}</div>
          <h2 className="mt-1 text-3xl font-bold sm:text-4xl">{t('For girls, women — and the people who support them', 'लड़कियों, महिलाओं — और उनका साथ देने वालों के लिए')}</h2>
          <p className="mt-3 text-muted">{t('Reproductive health is everyone\'s business. Vijayaa adapts to your stage and role, and gives fathers, brothers and partners the knowledge to help.', 'प्रजनन स्वास्थ्य सबका विषय है। विजया आपके पड़ाव और भूमिका के अनुसार ढलता है, और पिता, भाई और साथियों को मदद करने की जानकारी देता है।')}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {[t('🌱 Young students', '🌱 छात्राएँ'), t('🌸 Menstruating adults', '🌸 वयस्क महिलाएँ'), t('💜 PCOS & endometriosis', '💜 PCOS और एंडोमेट्रियोसिस'), t('🌼 Fertility & pregnancy', '🌼 प्रजनन और गर्भावस्था'), t('🌞 Menopause', '🌞 मेनोपॉज़'), t('🤝 Men & families', '🤝 पुरुष और परिवार'), t('🩺 Doctors', '🩺 डॉक्टर'), t('💛 ASHA workers', '💛 आशा कार्यकर्ता'), t('🙌 Volunteers', '🙌 स्वयंसेवक')].map((x) => (
              <span key={x} className="chip">{x}</span>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-2 font-display text-xl font-bold">
            <HeartHandshake className="size-5 text-rose-500" /> {t('Our impact, live', 'हमारा असर, लाइव')}
          </div>
          <p className="mt-1 text-sm text-muted">{t('Real numbers from the Vijayaa community — every one is a person helped.', 'विजया समुदाय के असली आँकड़े — हर एक मदद पाया इंसान है।')}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              [impact?.members ?? 0, t('members', 'सदस्य')],
              [impact?.padsDistributed ?? 0, t('pads distributed', 'पैड बाँटे')],
              [impact?.consults ?? 0, t('doctor consults', 'डॉक्टर परामर्श')],
              [impact?.questionsAnswered ?? 0, t('questions answered', 'सवालों के जवाब')],
              [impact?.lessonsCompleted ?? 0, t('lessons completed', 'पाठ पूरे')],
              [impact?.volunteers ?? 0, t('volunteers', 'स्वयंसेवक')],
            ].map(([n, l]) => (
              <div key={String(l)} className="rounded-2xl bg-cream p-4">
                <div className="font-display text-3xl font-extrabold text-teal-800">{Number(n).toLocaleString('en-IN')}</div>
                <div className="text-sm font-semibold text-muted">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-3xl bg-rose-50 p-8 text-center sm:p-12">
        <h2 className="text-3xl font-bold sm:text-4xl">{t('Victory is an informed society.', 'विजय है एक जागरूक समाज।')}</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted">{t('Join free in under a minute. Your data stays private, and you can stay anonymous in the community.', 'एक मिनट में मुफ़्त जुड़ें। आपका डेटा निजी रहता है, और आप समुदाय में गुमनाम रह सकती हैं।')}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <LinkButton to="/signup" size="lg" variant="rose">
            {t('Join the movement', 'आंदोलन से जुड़ें')}
          </LinkButton>
          <LinkButton to="/learn" size="lg" variant="secondary">
            {t('Start learning', 'सीखना शुरू करें')}
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
