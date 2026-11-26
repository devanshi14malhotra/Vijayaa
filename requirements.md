# VIJAYAA - Requirements & Specification

## 1. Executive Overview
VIJAYAA is a digital reproductive health education and empowerment platform designed to:
- Provide medically verified, stigma-free education
- Enable anonymous question submission
- Debunk myths with scientific clarity
- Offer emotional reassurance resources

⚠️ It is NOT a diagnostic, therapeutic, or emergency service.

## 2. Market & Context Justification (India)
- Reproductive health in India faces cultural taboos, low rural health literacy, heavy reliance on misinformation.
- Aligns with SDG 3, National health literacy goals, Digital India.

## 3. Full Feature Set (MVP)
### 3.1 Educational Content Hub
- **Modules**: Menstruation, Hygiene, Nutrition, Mental Health, PCOS, Reproductive rights.
- **Features**: Micro-learning (3-5 min), Infographics, Search, Bookmarking, Progress tracking.
- **Content Pipeline**: Draft -> Review -> Approve -> Publish.

### 3.2 Anonymous Q&A System
- **Features**: Anonymous submission, randomized IDs, Content filtering, AI toxicity filter.
- **Moderation**: Human review before posting.
- **SLA**: 24-48 hours.

### 3.3 Myth vs Fact Module
- **Features**: Swipeable myth cards, Shareable graphics.

### 3.4 Emotional Support Section
- **Features**: Reassurance messages, Crisis helpline links, "When to seek help".

### 3.5 Admin Dashboard
- **Features**: Moderation panel, CMS, User analytics, RBAC (Moderator, Reviewer, Admin).

## 4. UI/UX Design Blueprint
- **Philosophy**: Calm, Non-clinical, Soft pastel palette, Simple language.
- **Structure**: Bottom Tab Navigation (Home, Learn, Ask, Myth vs Fact, Resources).
- **Key Screens**: Swipe-based learning, Anonymous Q&A input.

## 5. Technical Architecture
- **Frontend (Web)**: React (Next.js recommended for Hackathon MVP)
- **Frontend (Mobile)**: Flutter (Future)
- **Backend**: Node.js (Express) / Next.js API Routes
- **Database**: PostgreSQL
- **Realtime**: Firebase
- **Hosting**: AWS/GCP (Vercel for MVP)

## 6. Database Design (Core Tables)
- Users, Questions, Responses, Modules, Audit Logs.

## 7. Security & Privacy
- Anonymous by default, No personal data required, Encrypted database.
- Compliance with India IT Act.

## 8. Infrastructure
- CI/CD with GitHub Actions.
- Backup strategy.

## 9. Content Governance
- Expert Review Panel (Gynecologist, Public health expert).

## 10. Legal
- "Not Medical Advice" disclaimer.

## 11. Performance
- <3 sec load time (3G).
- Mobile-first.

## 12. Risks
- Misinformation, Cultural backlash, Abuse.

## 13. Budget (Hackathon)
- Low-cost deployment.
