# 🌸 Vijayaa: menstrual & reproductive health companion

**Vijayaa** (विजया, "victory") is a full-stack, bilingual (English / हिंदी) health companion for every stage of life: a girl's first period, menstruation, PCOS and endometriosis, fertility and pregnancy, perimenopause and menopause. It also serves the men and families who support them.

It bridges two gaps. **The knowledge gap:** 71% of Indian girls know nothing about periods before their first one. **The care gap** between urban and rural India. It combines digital tools with a real-world support network.

---

## ✨ Features

| Area | What it does |
|---|---|
| **Smart onboarding** | Picks language, age and life stage. Location is classified **urban or rural automatically** (OpenStreetMap reverse-geocoding), so users never have to label themselves. Rural users get low-data mode and an ASHA/PHC-first home. |
| **Cycle tracker** | Calendar with logged and predicted periods, fertile window, ovulation and PMS days. Shows cycle regularity and flags long or short cycles, missed periods and prolonged bleeding. |
| **Daily check-in** | Stage-specific symptoms (0–5), flow, pain, mood, energy, sleep, water, exercise, discharge, and a journal with **Hindi voice input**. Works **offline** and syncs later. |
| **AI insights** | Which symptoms peak in which phase, flare-up predictions before a period, the link between sleep and next-day fatigue, mood trends, and logging streaks. Charts include a data table view. |
| **Health reports** | Date-range summary with red flags and an AI narrative. **Download as PDF** or **share securely with a doctor**; access can be revoked. |
| **Sakhi (AI companion)** | Chat 24×7 in Hindi, English or Hinglish, by text or **voice**, with read-aloud. It adapts to life stage, conditions, region and tracker data. Red-flag messages always surface emergency helplines. **Guests can chat without signing up.** |
| **Learn hub** | 12 doctor-reviewed modules (EN + HI) with quizzes, progress, bookmarks and search. Includes **Myth vs Fact** swipe cards you can share on WhatsApp. |
| **Wellness** | Yoga for cramps, PCOS and menopause with guided timers and voice. Also breathing animations (box, 4-7-8), 5-4-3-2-1 grounding, a heat-pad timer, CBT thought records, activity scheduling, mindfulness, and a creative drawing and writing space. |
| **Find Care map** | Leaflet map of PHCs, CHCs, hospitals, pharmacies, **Jan Aushadhi ₹1 pads**, pad banks and Anganwadis. Adds **live nearby results from OpenStreetMap**. The map is tap-to-load in low-data mode. |
| **Doctors & telemedicine** | Verified directory filtered by specialty, language and free consults (**free for rural users**). Slot booking, **Jitsi video consult rooms**, real-time chat, and doctor notes. |
| **Rural bridge** | ASHA/ANM directory and **call-back requests**, real government schemes (Menstrual Hygiene Scheme, Jan Aushadhi Suvidha, RKSK, JSY/JSSK, PMMVY, PM-JAY…) and helplines. |
| **Community** | Anonymous forum with auto-aliases, reactions, replies and reporting. AI plus wordlist pre-moderation, auto-hide after 3 reports, and opt-in peer messages. |
| **Ask an expert** | Anonymous Q&A (no account needed) with a private tracking ID. Verified doctors and ASHAs answer. |
| **Outreach** | Pad drives, school sessions and health camps on a map, with sign-ups. A **pad-request queue** that volunteers claim and deliver, and a live public impact counter. |
| **Portals** | **Doctor:** appointments, availability, shared reports, Q&A and content review. **ASHA:** call-back queue, pad requests, adding health centres. **Admin:** analytics, expert verification, moderation, feedback, AI key health. |
| **Accessibility & reach** | Installable PWA with an offline shell, low-data mode, an SOS help button on every page, and data export plus account deletion. |

## 🧱 Tech stack

- **Client:** React 19, Vite, TypeScript, Tailwind CSS v4, TanStack Query, Zustand, React Router, Recharts, React-Leaflet (OpenStreetMap), Web Speech API, vite-plugin-pwa (Workbox)
- **Server:** Node.js, Express 5, TypeScript, Prisma ORM, **MySQL 8+/9**, Socket.IO, PDFKit, Zod, JWT (httpOnly cookie), Helmet, rate limiting
- **AI:** 2 × Groq + 1 × Gemini keys in a **rotating pool** (round-robin, cooldown on 429/5xx/timeouts), with a **bilingual rule-based fallback** when every key fails
- **Free, keyless integrations:** OpenStreetMap tiles, Nominatim and Overpass; Jitsi Meet; browser speech

## 🚀 Getting started

**Prerequisites:** Node.js 20+ and a running MySQL 8+ server.

```bash
# 1. Install everything (npm workspaces)
npm install

# 2. Configure the server
cp .env.example server/.env
#    → edit server/.env: set DATABASE_URL (MySQL user/password) and your AI keys

# 3. Create the database tables + load demo content
npm run db:setup

# 4. Run client (http://localhost:5173) and API (http://localhost:4000) together
npm run dev
```

The `vijayaa` database is created automatically if your MySQL user has permission. Otherwise run `CREATE DATABASE vijayaa CHARACTER SET utf8mb4;` first.

### Environment variables (`server/.env`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | `mysql://USER:PASSWORD@localhost:3306/vijayaa` |
| `JWT_SECRET` | Long random string used to sign login cookies |
| `CLIENT_URL` | Front-end origin, for CORS (default `http://localhost:5173`) |
| `GROQ_API_KEY_1`, `GROQ_API_KEY_2`, `GEMINI_API_KEY` | AI keys, rotated automatically. Leave them empty to use the rule-based Sakhi. |
| `GROQ_MODEL`, `GEMINI_MODEL` | Optional model overrides (defaults: `llama-3.3-70b-versatile`, `gemini-2.0-flash`) |

### Demo accounts

After seeding, every demo account uses the password **`Vijayaa@123`**. The login page has one-click buttons for each.

| Email | Role |
|---|---|
| `priya@demo.vijayaa.app` | User: urban, 24, PCOS, ~4 months of history |
| `sunita@demo.vijayaa.app` | User: rural, Hindi, perimenopause, low-data mode |
| `dr.anjali@demo.vijayaa.app` | Doctor (gynaecologist) |
| `asha@demo.vijayaa.app` | ASHA worker |
| `volunteer@demo.vijayaa.app` | Volunteer |
| `admin@demo.vijayaa.app` | Admin |

Doctors, facilities, ASHA contacts and events in the seed are **clearly marked "Sample"** and use placeholder phone numbers. Helplines and government schemes are real.

## 📜 Scripts

| Command | What it does |
|---|---|
| `npm run dev` | API and client with hot reload |
| `npm test` | Server test suite (Vitest): cycle maths, insights, AI key rotation, rule engine, moderation, API |
| `npm run build` | Type-check and build server and client |
| `npm start` | Run the built server. It also serves the built client and PWA on port 4000. |
| `npm run db:setup` | Apply migrations and seed demo data |
| `npm run db:seed` | Re-seed. **Wipes existing data.** |

## 🗂️ Project structure

```
vijayaa/
├─ client/                 React PWA
│  └─ src/
│     ├─ pages/            track/, learn/, wellness/, care/, community/, outreach/, portals/ …
│     ├─ components/       Layout, UI kit, CycleRing, MapView …
│     ├─ lib/              api, constants (bilingual labels), offline queue, speech, socket
│     └─ store/            app state + t('English', 'हिंदी') helper
├─ server/
│  ├─ prisma/              schema.prisma, migrations, seed + seed-data (EN/HI content)
│  ├─ src/
│  │  ├─ ai/               keyPool (rotation), providers (groq, gemini), ruleEngine, ai.service
│  │  ├─ services/         cyclePrediction, insights, report (PDF), geo, moderation
│  │  ├─ routes/           auth, profile, tracking, reports, chat, content, community, care, messages, outreach, admin
│  │  └─ middleware/       auth (JWT + roles), errors, rate limits
│  └─ tests/
├─ docs/                   Project decks & proposal
├─ Dockerfile, docker-compose.yml
└─ .env.example
```

## 🤖 How the AI rotation works

1. Each request starts at the next key in the pool (`groq-1 → groq-2 → gemini-1`), which spreads the load.
2. A key that fails gets a cooldown. Rate limits (429) follow `retry-after` and default to 60 seconds. Invalid keys (401/403) cool down for 1 hour. Server errors and timeouts cool down briefly. The next key is tried straight away.
3. If every key fails, Sakhi answers from a curated **bilingual rule engine**. It covers periods, cramps, PCOS, endometriosis, hygiene, fertility, STIs, menopause, mood, nutrition, supporters and myths.
4. Messages with red-flag symptoms **always** include emergency helplines (112, 108, Tele-MANAS 14416), whichever engine answered.
5. The admin dashboard shows live usage, failures and cooldowns for each key.

## 🐳 Docker

```bash
docker compose up --build        # MySQL + app on http://localhost:4000
docker compose exec app npm run db:seed -w server   # optional demo data
```

## ⚠️ Disclaimer

Vijayaa provides health education and support, **not medical diagnosis**. Always consult a qualified doctor. In an emergency call **112**.
