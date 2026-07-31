# AimnexTech — AI CV Builder SaaS & Career Engine

[![Phase 8 Complete](https://img.shields.io/badge/Status-Production%20Ready%20(Phase%208)-emerald?style=for-the-badge)](https://aimnextech-cvbuilder.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

AimnexTech is an enterprise-grade full-stack AI Resume/CV Builder, Cover Letter Writer, ATS Checker, Application Tracker, and Career Management SaaS platform. Built with **React 18**, **Vite**, **Tailwind CSS**, **Express.js**, **Google Gemini 1.5/3.6 AI Engine**, **Paystack Monetization**, and **Clerk Authentication**.

---

## 🎯 FIXED 8-PHASE ROADMAP — ALL PHASES COMPLETE

- [x] **Phase 1 — SaaS Foundation**: Authentication (Clerk + Google OAuth), Onboarding workflow, Responsive Dashboard layout, Settings management, User state persistence.
- [x] **Phase 2 — Resume Engine**: Multi-resume creation, Live interactive side-by-side preview, Real-time autosave, Reorderable sections, Rich HTML text editing, Custom color themes, High-fidelity PDF export & recruiters share links.
- [x] **Phase 3 — Template Engine**: 15+ ATS-friendly templates (Minimal, Professional, Executive, Technical, Creative, Academic), Dynamic layout customization, Design settings panel, Real-time template switching.
- [x] **Phase 4 — AI Intelligence**: AI Summary Writer (Entry/Mid/Senior levels), Work Experience Improvement Engine, Bullet Point Generator, Skill Gap Analysis, ATS Resume Checker & Match Scoring, AI Cover Letter Generator, AI Interview Prep Coach.
- [x] **Phase 5 — Monetization (Paystack)**: Multi-tier pricing plans (Free, Pro, Premium), Server-side Paystack transaction initialization, Popup inline checkout, Webhook signature verification, Subscription status management, Feature gating & quota enforcement.
- [x] **Phase 6 — Career Tools**: Job Applications Kanban/Table Tracker, Tailored Resume Workspace, Cover Letter Generator & Management, AI Interview Prep Workspace with mock questions and feedback, Skill Gap Analyzer.
- [x] **Phase 7 — Admin Platform**: Server-enforced single-administrator protection (`ADMIN_EMAIL=austinemakwaka254@gmail.com`), KPIs Overview, User Management, Subscription Control, Payments & Transactions Ledger, Template & AI Quota Settings, Audit Logs & CSV Data Exports.
- [x] **Phase 8 — Production Hardening**: Security headers, Sliding-window rate limiters for AI and Billing APIs, Production health check endpoint (`/api/health`), SEO OpenGraph tags, `robots.txt`, `sitemap.xml`, Legal pages (Privacy Policy & Terms of Service), Zero-lint codebase, High-reliability server bundling.

---

## 🛡️ SECURITY & AUTHORIZATION ARCHITECTURE

### Single Authorized Platform Administrator
- Platform administration is **strictly constrained** to **ONE** authorized email address:
  ```env
  ADMIN_EMAIL=austinemakwaka254@gmail.com
  ```
- Admin endpoints (`/api/admin/*`) enforce server-side validation via `requireAdminMiddleware`. Access attempts from non-admin emails fail closed with `403 Forbidden` responses.
- Client-side navigation to `/admin` routes is protected by `AdminGuard`, which executes a server-side check before rendering any administrative interface.

### Key Protection & API Proxying
- **Zero Client-Side Secret Leakage**: `GEMINI_API_KEY`, `PAYSTACK_SECRET_KEY`, and `CLERK_SECRET_KEY` are kept exclusively on the Node/Express backend server.
- All AI queries, payment initializations, and admin operations pass through authenticated Express server endpoints (`/api/*`).
- Security Headers (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, `XSS-Protection`) are applied to all API and page requests.
- Rate limiting middleware restricts abusive AI token usage (30 req/min) and checkout initializations (15 req/min).

---

## 🚀 ENVIRONMENT VARIABLES

Copy `.env.example` to `.env` and provide your credentials:

```env
# Gemini AI Engine (Server-side ONLY)
GEMINI_API_KEY=your_gemini_api_key_here
AI_TEXT_MODEL=gemini-3.6-flash
AI_ANALYSIS_MODEL=gemini-3.6-flash

# Clerk Authentication (Client + Server)
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Paystack SaaS Billing (Server Secret + Client Public)
PAYSTACK_SECRET_KEY=sk_test_...
VITE_PAYSTACK_PUBLIC_KEY=pk_test_...

# Single Platform Administrator Email
ADMIN_EMAIL=austinemakwaka254@gmail.com
```

---

## 💻 LOCAL DEVELOPMENT & BUILD

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```
   Runs Vite + Express custom server on `http://localhost:3000`.

3. **Production Build**:
   ```bash
   npm run build
   ```
   Compiles frontend assets with Vite to `/dist` and bundles `server.ts` into a self-contained CJS production binary at `/dist/server.cjs`.

4. **Production Start**:
   ```bash
   npm run start
   ```
   Executes `node dist/server.cjs` on port `3000`.

---

## 🩺 PRODUCTION HEALTH CHECK & OBSERVABILITY

- **Health Endpoint**: `GET /api/health`
- Returns system status, environment state, uptime, and configuration status of essential services:
  ```json
  {
    "status": "healthy",
    "environment": "production",
    "timestamp": "2026-07-31T13:40:00.000Z",
    "version": "1.0.0",
    "uptimeSeconds": 3600,
    "services": {
      "geminiApiConfigured": true,
      "paystackConfigured": true,
      "clerkConfigured": true,
      "adminConfigured": true,
      "adminEmail": "austinemakwaka254@gmail.com"
    }
  }
  ```

---

## 📄 LEGAL & PUBLIC PAGES

- **Landing Page**: `/`
- **Pricing**: `/pricing`
- **Privacy Policy**: `/privacy`
- **Terms of Service**: `/terms`
- **Robots Config**: `/robots.txt`
- **Sitemap**: `/sitemap.xml`

---

## 📄 LICENSE

Copyright © 2026 AimnexTech. All rights reserved.
