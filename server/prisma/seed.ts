/* eslint-disable no-console */
import { PrismaClient, type Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { MODULES } from './seed-data/learn.js';
import { MYTHS, EXERCISES } from './seed-data/wellness.js';
import { HELPLINES, SCHEMES, buildFacilities, DOCTORS, ASHAS, EVENTS } from './seed-data/network.js';

const prisma = new PrismaClient();
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? 'Vijayaa@123';
const DAY = 86400000;
const utcDay = (offset: number) => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()) + offset * DAY);
};

/** Deterministic pseudo-random so seeded history is stable between runs. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

async function wipe() {
  // Order matters for FK constraints; cascade handles most children.
  await prisma.$transaction([
    prisma.aiUsage.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.message.deleteMany(),
    prisma.conversationMember.deleteMany(),
    prisma.conversation.deleteMany(),
    prisma.answer.deleteMany(),
    prisma.question.deleteMany(),
    prisma.report.deleteMany(),
    prisma.reaction.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.post.deleteMany(),
    prisma.reportShare.deleteMany(),
    prisma.appointment.deleteMany(),
    prisma.availabilitySlot.deleteMany(),
    prisma.ashaCallback.deleteMany(),
    prisma.eventSignup.deleteMany(),
    prisma.event.deleteMany(),
    prisma.padRequest.deleteMany(),
    prisma.feedback.deleteMany(),
    prisma.exerciseSession.deleteMany(),
    prisma.progress.deleteMany(),
    prisma.bookmark.deleteMany(),
    prisma.article.deleteMany(),
    prisma.module.deleteMany(),
    prisma.myth.deleteMany(),
    prisma.exercise.deleteMany(),
    prisma.govScheme.deleteMany(),
    prisma.helpline.deleteMany(),
    prisma.facility.deleteMany(),
    prisma.ashaWorker.deleteMany(),
    prisma.doctorProfile.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

async function main() {
  console.log('🌱 Seeding Vijayaa…');
  await wipe();
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // ─────────── Content ───────────
  for (const [mi, m] of MODULES.entries()) {
    const { articles, ...mod } = m;
    const created = await prisma.module.create({ data: { ...mod, order: mi } });
    for (const [ai, a] of articles.entries()) {
      await prisma.article.create({
        data: {
          ...a,
          quiz: (a.quiz ?? undefined) as Prisma.InputJsonValue | undefined,
          moduleId: created.id,
          order: ai,
          status: 'PUBLISHED',
          reviewedBy: 'Vijayaa medical review panel',
        },
      });
    }
  }
  await prisma.myth.createMany({ data: MYTHS.map((m, i) => ({ ...m, order: i })) });
  for (const e of EXERCISES) await prisma.exercise.create({ data: { ...e, steps: e.steps as unknown as Prisma.InputJsonValue } });
  await prisma.helpline.createMany({ data: HELPLINES });
  await prisma.govScheme.createMany({ data: SCHEMES });
  await prisma.facility.createMany({ data: buildFacilities().map((f) => ({ ...f, isSample: true, verified: true })) });
  console.log(`  ✓ ${MODULES.length} modules, ${MODULES.reduce((a, m) => a + m.articles.length, 0)} articles, ${MYTHS.length} myths, ${EXERCISES.length} exercises`);

  // ─────────── Demo accounts ───────────
  const admin = await prisma.user.create({
    data: { email: 'admin@demo.vijayaa.app', name: 'Vijayaa Admin', passwordHash: hash, role: 'ADMIN', alias: 'GuardianLotus1', verified: true, onboarded: true, avatarColor: '#0F5E5A', profile: { create: { lifeStage: 'SUPPORTER' } } },
  });

  const doctorUsers = [];
  for (const [i, d] of DOCTORS.entries()) {
    const { name, email, ...doc } = d;
    const u = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: hash,
        role: 'DOCTOR',
        verified: true,
        onboarded: true,
        alias: `HealerNeem${100 + i}`,
        avatarColor: ['#0F766E', '#BE185D', '#7C3AED', '#C2410C'][i % 4],
        profile: { create: { lifeStage: 'SUPPORTER' } },
        doctorProfile: { create: { ...doc, isSample: true, rating: Math.round((4.5 + (i % 5) * 0.1) * 10) / 10, freeForRural: true, teleconsult: true } },
      },
      include: { doctorProfile: true },
    });
    doctorUsers.push(u);
    // Slots: next 10 days, mornings & evenings (IST)
    const slots: { doctorId: string; startsAt: Date; endsAt: Date }[] = [];
    for (let day = 1; day <= 10; day++) {
      if ((day + i) % 7 === 0) continue; // a day off
      const base = utcDay(day);
      for (const hourIst of i % 2 === 0 ? [10, 10.5, 11, 11.5, 17, 17.5] : [12, 12.5, 18, 18.5, 19]) {
        const start = new Date(base.getTime() + (hourIst - 5.5) * 3600000);
        slots.push({ doctorId: u.doctorProfile!.id, startsAt: start, endsAt: new Date(start.getTime() + 20 * 60000) });
      }
    }
    await prisma.availabilitySlot.createMany({ data: slots });
  }
  // One unverified doctor so the admin verification queue has something to review.
  await prisma.user.create({
    data: {
      email: 'dr.pending@demo.vijayaa.app',
      name: 'Dr. Neha Gupta',
      passwordHash: hash,
      role: 'DOCTOR',
      verified: false,
      onboarded: true,
      alias: 'HealerTulsi404',
      profile: { create: { lifeStage: 'SUPPORTER' } },
      doctorProfile: { create: { specialization: 'Gynaecologist', qualifications: 'MBBS, DGO', experienceYrs: 5, languages: ['Hindi', 'English'], clinicName: 'Gupta Women\'s Clinic', address: 'Sector 18', city: 'Noida', state: 'Uttar Pradesh', fee: 300, bio: 'Awaiting verification.', isSample: true } },
    },
  });

  // ASHA workers (sample directory) — first one is a login-able demo account.
  for (const [i, a] of ASHAS.entries()) {
    const phone = `00000000${String(i + 1).padStart(2, '0')}`;
    if (i === 0) {
      await prisma.user.create({
        data: {
          email: 'asha@demo.vijayaa.app',
          name: a.name,
          passwordHash: hash,
          role: 'ASHA',
          verified: true,
          onboarded: true,
          language: 'hi',
          phone,
          alias: 'DidiMarigold21',
          avatarColor: '#B45309',
          profile: { create: { lifeStage: 'SUPPORTER', district: a.district, state: a.state } },
          ashaProfile: { create: { ...a, phone, isSample: true } },
        },
      });
    } else {
      await prisma.ashaWorker.create({ data: { ...a, phone, isSample: true } });
    }
  }

  const volunteer = await prisma.user.create({
    data: { email: 'volunteer@demo.vijayaa.app', name: 'Rahul Mehta', passwordHash: hash, role: 'VOLUNTEER', onboarded: true, alias: 'BraveBanyan77', avatarColor: '#1D4ED8', profile: { create: { lifeStage: 'SUPPORTER', city: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh', areaType: 'URBAN' } } },
  });

  // Priya — urban, 24, PCOS, rich history
  const priya = await prisma.user.create({
    data: {
      email: 'priya@demo.vijayaa.app',
      name: 'Priya Sharma',
      passwordHash: hash,
      role: 'USER',
      onboarded: true,
      alias: 'CalmLotus108',
      avatarColor: '#BE185D',
      profile: {
        create: { age: 24, gender: 'Female', lifeStage: 'MENSTRUATING', conditions: ['PCOS'], cycleLength: 33, periodLength: 5, city: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462, areaType: 'URBAN', goals: ['TRACK_PERIOD', 'LEARN', 'FIND_DOCTOR', 'COMMUNITY'], dmOptIn: true },
      },
    },
  });

  // Sunita — rural, Hindi, perimenopause
  const sunita = await prisma.user.create({
    data: {
      email: 'sunita@demo.vijayaa.app',
      name: 'Sunita Devi',
      passwordHash: hash,
      role: 'USER',
      language: 'hi',
      lowDataMode: true,
      onboarded: true,
      alias: 'SteadyNeem45',
      avatarColor: '#B45309',
      profile: { create: { age: 46, gender: 'Female', lifeStage: 'PERIMENOPAUSE', conditions: ['ANAEMIA'], cycleLength: 38, periodLength: 6, city: 'Malihabad', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.9215, lng: 80.7136, areaType: 'RURAL', goals: ['LEARN', 'FIND_DOCTOR'] } },
    },
  });

  // ─────────── Priya's tracking history (~5 cycles, PCOS-like variability) ───────────
  const r = rng(42);
  const cycleLens = [36, 31, 39, 33, 35];
  // Current (6th) cycle started 12 days ago, so the demo shows a mid-cycle state.
  let start = -(cycleLens.reduce((a, b) => a + b, 0) + 12);
  const starts: number[] = [];
  for (const len of cycleLens) {
    starts.push(start);
    start += len;
  }
  starts.push(start); // current cycle start (≈ 12 days ago)
  for (const [i, s] of starts.entries()) {
    const periodLen = 5 + (i % 2);
    await prisma.cycleLog.create({ data: { userId: priya.id, startDate: utcDay(s), endDate: utcDay(s + periodLen - 1), flow: i % 3 === 0 ? 'HEAVY' : 'MEDIUM' } });
  }
  const logs: Prisma.DailyLogCreateManyInput[] = [];
  const journals = [
    'Cramps were bad this morning but the hot water bottle helped. Feeling a bit low.',
    'Good day! Went for a walk with Neha and felt calm and happy.',
    'Tired and irritable, did not sleep well. Craving sweets.',
    'Feeling better and more energetic today. Grateful for my mom.',
    'Anxious about exams, bloated and headache.',
    'Peaceful evening, did the cramp relief yoga.',
  ];
  for (let d = -110; d <= 0; d++) {
    if (r() < 0.18) continue; // skipped days
    const cycleStart = [...starts].reverse().find((s) => s <= d);
    if (cycleStart === undefined) continue;
    const cd = d - cycleStart + 1;
    const nextStart = starts.find((s) => s > d) ?? cycleStart + 34;
    const toNext = nextStart - d;
    const menstrual = cd <= 5;
    const pms = toNext <= 6 && toNext > 0;
    const n = () => Math.round(r() * 1.4);
    const symptoms: Record<string, number> = {
      cramps: menstrual ? 2 + Math.round(r() * 3) : pms ? n() : 0,
      bloating: pms ? 2 + Math.round(r() * 2) : menstrual ? 1 + n() : n() > 1 ? 1 : 0,
      acne: pms ? 2 + n() : n() > 1 ? 1 : 0,
      fatigue: menstrual ? 2 + n() : pms ? 2 + n() : n(),
      irritability: pms ? 2 + Math.round(r() * 2) : 0,
      headache: pms && r() > 0.5 ? 2 : 0,
      cravings: pms ? 2 + n() : 0,
      back_pain: menstrual ? 1 + n() : 0,
      excess_hair: r() > 0.85 ? 1 : 0,
      anxiety: r() > 0.75 ? 2 : pms ? 1 : 0,
    };
    for (const k of Object.keys(symptoms)) if (!symptoms[k]) delete symptoms[k];
    const poorSleep = r() < 0.25;
    logs.push({
      userId: priya.id,
      date: utcDay(d),
      symptoms,
      mood: menstrual || pms ? 2 + Math.round(r() * 1.5) : 3 + Math.round(r() * 2),
      moods: pms ? ['IRRITABLE', 'TIRED'] : menstrual ? ['TIRED'] : ['CALM'],
      energy: menstrual ? 2 : pms ? 2 + n() : 3 + n(),
      sleepHours: poorSleep ? 5 + Math.round(r() * 10) / 10 : 7 + Math.round(r() * 15) / 10,
      sleepQuality: poorSleep ? 2 : 4,
      pain: menstrual ? 4 + Math.round(r() * 3) : pms ? Math.round(r() * 3) : 0,
      flow: menstrual ? (cd <= 2 ? 'HEAVY' : cd <= 4 ? 'MEDIUM' : 'LIGHT') : 'NONE',
      water: 5 + Math.round(r() * 4),
      exercise: r() > 0.5 ? 20 + Math.round(r() * 25) : 0,
      journal: r() > 0.7 ? journals[Math.floor(r() * journals.length)] : null,
      moodScore: null,
    });
  }
  // fatigue the day after poor sleep → correlation insight
  for (let i = 1; i < logs.length; i++) {
    if ((logs[i - 1].sleepQuality ?? 4) <= 2) {
      const s = logs[i].symptoms as Record<string, number>;
      s.fatigue = Math.min(5, (s.fatigue ?? 0) + 2);
    }
  }
  await prisma.dailyLog.createMany({ data: logs });

  // Sunita — a few cycles + logs
  for (const s of [-120, -78, -40]) await prisma.cycleLog.create({ data: { userId: sunita.id, startDate: utcDay(s), endDate: utcDay(s + 6), flow: 'HEAVY' } });
  const sLogs: Prisma.DailyLogCreateManyInput[] = [];
  for (let d = -30; d <= 0; d += 2) {
    sLogs.push({ userId: sunita.id, date: utcDay(d), symptoms: { hot_flash: 2 + Math.round(r() * 2), night_sweats: 1 + Math.round(r() * 2), fatigue: 3, joint_pain: 2, insomnia: 2 }, mood: 3, energy: 2, sleepHours: 5.5, sleepQuality: 2, pain: 2, flow: 'NONE', moods: ['TIRED'] });
  }
  await prisma.dailyLog.createMany({ data: sLogs });

  await prisma.reminder.createMany({
    data: [
      { userId: priya.id, kind: 'LOG', title: 'Log today\'s symptoms', time: '21:00', days: [] },
      { userId: priya.id, kind: 'WATER', title: 'Drink a glass of water', time: '11:00', days: [] },
      { userId: sunita.id, kind: 'IRON', title: 'आयरन की गोली लें', time: '14:00', days: ['MON', 'THU'] },
    ],
  });

  // ─────────── Community ───────────
  const posts = [
    { author: priya, title: 'Finally got diagnosed with PCOS after 3 years of irregular periods', body: 'I kept being told it was "just stress". Tracking my cycles here and showing the report to a gynaecologist finally got me tested. Feeling relieved but also overwhelmed. What helped you in the first few months?', tags: ['PCOS', 'Wins'] },
    { author: sunita, title: 'गर्मी और रात को पसीना — क्या करूँ?', body: 'पिछले कुछ महीनों से रात को बहुत पसीना आता है और नींद नहीं आती। पीरियड भी अनियमित हो गए हैं। क्या यह मेनोपॉज़ है? गाँव में किससे बात करें समझ नहीं आता।', tags: ['Menopause', 'Rural Life'] },
    { author: volunteer, title: 'As a brother, how do I support my sister during painful periods?', body: 'My younger sister misses school 2 days every month because of cramps. My parents say it\'s normal. I want to help but don\'t know how to bring it up. Any advice?', tags: ['Supporters', 'Periods'] },
    { author: priya, title: 'Small win: did the cramp relief yoga every day this cycle 🌸', body: 'Not a miracle, but my pain dropped from 7/10 to about 4/10 on day 1. Pairing it with a hot-water bottle and ajwain water. Sharing in case it helps someone!', tags: ['Periods', 'Wins'] },
  ];
  const createdPosts = [];
  for (const [i, p] of posts.entries()) {
    createdPosts.push(await prisma.post.create({ data: { authorId: p.author.id, title: p.title, body: p.body, tags: p.tags, anonymous: true, createdAt: new Date(Date.now() - (posts.length - i) * 7 * 3600000) } }));
  }
  const anjali = doctorUsers[0];
  await prisma.comment.createMany({
    data: [
      { postId: createdPosts[0].id, authorId: sunita.id, body: 'Bahut himmat wali baat hai. Take it one step at a time 💛', anonymous: true },
      { postId: createdPosts[0].id, authorId: anjali.id, body: 'Congratulations on advocating for yourself. In the first months, focus on small consistent changes — regular meals with protein, 30 minutes of movement, and good sleep. Avoid crash diets. Follow up with your doctor in 3 months to review.', anonymous: false },
      { postId: createdPosts[1].id, authorId: anjali.id, body: 'सुनिता जी, यह पेरीमेनोपॉज़ के आम लक्षण हैं। सूती कपड़े पहनें, सोने से पहले ठंडा पानी पिएँ, और शाम को मसालेदार खाना कम करें। अपनी आशा दीदी से हीमोग्लोबिन जाँच के लिए कहें। आप विजया पर मुझसे मुफ़्त वीडियो परामर्श भी ले सकती हैं।', anonymous: false },
      { postId: createdPosts[2].id, authorId: priya.id, body: 'Just asking "do you need anything?" means a lot. Also — missing school every month for pain is NOT normal. Encourage her to see a gynaecologist, it could be endometriosis.', anonymous: true },
    ],
  });
  await prisma.reaction.createMany({
    data: [
      { postId: createdPosts[0].id, userId: sunita.id, kind: 'HUG' },
      { postId: createdPosts[0].id, userId: volunteer.id, kind: 'HUG' },
      { postId: createdPosts[3].id, userId: sunita.id, kind: 'HELPFUL' },
      { postId: createdPosts[2].id, userId: priya.id, kind: 'SAME' },
    ],
  });

  // ─────────── Anonymous Q&A ───────────
  const qa = [
    { body: 'Is it normal to have periods twice in one month? I am 15.', category: 'Periods', answer: 'In the first 1–2 years after periods start, cycles are often irregular, and two periods in a month can happen. If it keeps happening for several months, if bleeding is very heavy, or if you feel dizzy or tired, please see a doctor and get your haemoglobin checked.' },
    { body: 'Can I use a menstrual cup if I have never had sex?', category: 'Hygiene', answer: 'Yes. Menstrual cups are safe for anyone who has started periods, regardless of sexual experience. Start with a small size, fold it, relax, and insert slowly. It may take a few cycles to get comfortable — that is normal.' },
    { body: 'Mujhe har mahine periods se pehle bahut gussa aata hai aur rona aata hai. Kya yeh normal hai?', category: 'Mental Health', answer: 'Periods se pehle mood badalna (PMS) bahut common hai, kyunki hormones girte hain. Exercise, achhi neend, kam namak-cheeni aur journal likhna madad karta hai. Agar gussa ya udaasi itni zyada hai ki kaam ya rishton par asar pade, toh yeh PMDD ho sakta hai — iska ilaaj hota hai, doctor se zaroor milein.' },
    { body: 'My periods stopped for 4 months but pregnancy test is negative. What should I do?', category: 'PCOS', answer: 'Missing periods for 3+ months (with a negative pregnancy test) should be checked. Common causes include PCOS, thyroid problems, high prolactin, big weight changes, or stress. A gynaecologist will usually suggest blood tests and an ultrasound. Please book a consult — this is very treatable.' },
  ];
  for (const [i, q] of qa.entries()) {
    const created = await prisma.question.create({ data: { publicId: `Q-DEMO${i + 1}`, body: q.body, category: q.category, status: 'APPROVED', askerId: i === 3 ? priya.id : null } });
    await prisma.answer.create({ data: { questionId: created.id, expertId: doctorUsers[i % 3].id, body: q.answer } });
  }
  await prisma.question.create({ data: { publicId: 'Q-WAIT1', body: 'Is white discharge after periods a sign of weakness? My grandmother says I should eat less.', category: 'Sexual Health', status: 'APPROVED' } });
  await prisma.question.create({ data: { publicId: 'Q-WAIT2', body: 'Kya periods mein mandir jaana galat hai? Ghar wale mana karte hain.', category: 'Periods', language: 'hi', status: 'APPROVED' } });

  // ─────────── Care network activity ───────────
  const nextSlot = await prisma.availabilitySlot.findFirst({ where: { doctorId: anjali.doctorProfile!.id }, orderBy: { startsAt: 'asc' } });
  if (nextSlot) {
    await prisma.availabilitySlot.update({ where: { id: nextSlot.id }, data: { booked: true } });
    await prisma.appointment.create({ data: { code: 'VJ-APT-0001', patientId: priya.id, doctorId: anjali.doctorProfile!.id, slotId: nextSlot.id, startsAt: nextSlot.startsAt, mode: 'VIDEO', reason: 'PCOS follow-up — irregular cycles and acne', roomName: 'Vijayaa-demo-a1b2c3d4e5f6' } });
    await prisma.reportShare.create({ data: { userId: priya.id, doctorId: anjali.doctorProfile!.id, fromDate: utcDay(-90), toDate: utcDay(0), note: 'Shared with appointment VJ-APT-0001' } });
    const conv = await prisma.conversation.create({ data: { kind: 'CONSULT', members: { create: [{ userId: priya.id }, { userId: anjali.id }] } } });
    await prisma.message.createMany({
      data: [
        { conversationId: conv.id, senderId: priya.id, body: 'Hello doctor, I have shared my health report for our appointment.', createdAt: new Date(Date.now() - 3600000) },
        { conversationId: conv.id, senderId: anjali.id, body: 'Thank you Priya, I\'ve reviewed it. Please keep logging until our call — see you then!', createdAt: new Date(Date.now() - 1800000) },
      ],
    });
  }

  // Events (sample, upcoming only)
  const asha = await prisma.user.findUniqueOrThrow({ where: { email: 'asha@demo.vijayaa.app' } });
  for (const [i, e] of EVENTS.entries()) {
    const { daysFromNow, hour, ...rest } = e;
    const creatorId = i % 2 === 0 ? volunteer.id : asha.id;
    await prisma.event.create({
      data: { ...rest, startsAt: new Date(utcDay(daysFromNow).getTime() + (hour - 5.5) * 3600000), creatorId, isSample: true, signups: { create: [{ userId: creatorId, asRole: 'VOLUNTEER' }] } },
    });
  }

  // Pad requests
  await prisma.padRequest.create({ data: { requesterId: sunita.id, forWhom: 'VILLAGE', quantity: 40, contactName: 'Sunita Devi', phone: '0000000099', address: 'Near Panchayat Bhawan, Malihabad', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.9215, lng: 80.7136, note: 'For adolescent girls in our village who cannot afford pads.' } });
  await prisma.ashaCallback.create({ data: { requesterId: sunita.id, ashaId: (await prisma.ashaWorker.findFirstOrThrow({ where: { userId: asha.id } })).id, phone: '0000000099', topic: 'रात को पसीना और अनियमित पीरियड के बारे में बात करनी है', preferredTime: 'शाम 5 बजे के बाद' } });

  await prisma.notification.createMany({
    data: [
      { userId: priya.id, title: 'Welcome to Vijayaa 🌸', body: 'Your companion for every stage of life. Start by logging today.', link: '/track/log' },
      { userId: priya.id, title: 'Your question was answered', body: 'An expert answered your question Q-DEMO4.', link: '/ask?tab=mine' },
      { userId: sunita.id, title: 'विजया में आपका स्वागत है 🌸', body: 'आज के लक्षण दर्ज करके शुरुआत करें।', link: '/track/log' },
    ],
  });

  console.log('  ✓ demo accounts, history, community, care network, events');
  console.log(`\n  Demo logins (password: ${DEMO_PASSWORD})`);
  for (const e of ['priya@demo.vijayaa.app (user, urban, PCOS)', 'sunita@demo.vijayaa.app (user, rural, Hindi)', 'dr.anjali@demo.vijayaa.app (doctor)', 'asha@demo.vijayaa.app (ASHA worker)', 'volunteer@demo.vijayaa.app (volunteer)', 'admin@demo.vijayaa.app (admin)']) console.log(`   • ${e}`);
  void admin;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
