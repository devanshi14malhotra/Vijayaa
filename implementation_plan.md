# Implementation Plan - VIJAYAA

## Phase 1: Project Initialization & Setup (current)
- [ ] Initialize Next.js project (React + API Routes support)
  - Need to confirm if user strictly wants separate Express server or if Next.js API routes are acceptable for MVP. Given the "Hackathon" context, Next.js is faster.
  - Setup basic folder structure.
- [ ] Configure Design System (Vanilla CSS variables)
  - Define color palette (Soft pastels: HSL values).
  - Define typography (Google Fonts: Inter/Outfit).
  - Setup global styles (`globals.css`).

## Phase 2: Core Components & Layout
- [ ] Create Layout Component (Mobile-first, Bottom Navigation for mobile view, Sidebar/Header for desktop).
- [ ] Implement Landing Page (Home)
  - Hero section.
  - Quick access buttons.
- [ ] Implement "educational Content Hub" UI
  - Card components for modules.
  - Progress tracking (mocked or local storage initially).

## Phase 3: Backend & Database (MVP)
- [ ] Setup PostgreSQL connection (using Prisma or raw pg).
- [ ] Create Database Schema (Users, Questions, Modules).
- [ ] Implement API endpoints for:
  - Consuming content modules.
  - Submitting anonymous questions.

## Phase 4: Specific Features
- [ ] Myth vs Fact Swipeable Interface.
- [ ] Anonymous Q&A Form.
- [ ] Admin Dashboard (Basic).

## Phase 5: Polish & Deployment
- [ ] SEO Meta tags.
- [ ] Performance check (Image optimization).
- [ ] Deploy to Vercel (or similar).
