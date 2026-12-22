# 00 — Master Executive Summary & Founder-Level Verdict

**Product:** Jintu (`jintu.in` / live MVP at `https://jintu-mvp.vercel.app/`)  
**Audit Date:** 15 December 2026  
**Scope:** Strictly read-only audit of the complete `Jintu_MVP` repository (`main` at `9dce764`, active `redesign` branch at `6a00a21`), live deployment (`https://jintu-mvp.vercel.app/`), CI guards/tests, and Indian/global EdTech market & regulatory landscape.

---

## 1. What Jintu Is

Jintu is an **18+, mobile-first, free career discovery and learning roadmap aggregator** built primarily for Indian college students, freshers, and early-career job switchers on mid-range Android devices over metered mobile data.

Rather than hosting proprietary courses or selling placement-guaranteed bootcamps, Jintu combines:
1. **Honest Career Role Guides:** 60 role guides and 7 role-comparison pages across 10 fields (`apps/web/src/content/roles/`), explaining what jobs actually entail without fake salary promises.
2. **Sequenced Daily Execution Roadmaps:** 9 roadmaps spanning 68 modules, 315 daily nodes (~310.9 authored hours), 494 licence-classified third-party links (reads, official docs, nocookie YouTube embeds with MB data estimates), 945 comprehension checks, and 173 interview questions (`docs/roadmaps/*.mjs`).
3. **Lightweight Habit & Momentum Engine:** Server-side streaks, points (strictly for momentum, never as credentials), spaced-repetition review flashcards, and a mobile-first step reader.

### Repository & Deployment Reality Check
- **Three Product Eras:**
  - *Era 1 (early Aug 2026, deleted):* Paid ₹499–₹999 6-week placement cohort sprint with AI grading, readiness scores, Razorpay, WhatsApp nudges, and college TPO dashboards (`docs/ARCHITECTURE.md`, `supabase/migrations.old/*`).
  - *Era 2 (Aug 2026 pivot, `main` at `9dce764`):* Deleted cohorts/grading/tiers/credentials and pivoted to a free learning aggregator (`CLAUDE.md:3-14`).
  - *Era 3 (`redesign` branch at `6a00a21`, 48 commits / 518 files / +35,264 lines ahead of `main`):* Rebuilt into a card-based interactive step engine (`Bricolage Grotesque` + `Figtree`, deep teal `#0A3B46`, 16 animal avatars, new `StatusLabel`, `Decide` step, glossary popups).
- **Live Site Discrepancy:** `https://jintu-mvp.vercel.app/` appears to serve an earlier `redesign` snapshot (pre-`5c6fd42`, evidenced by `/report` still showing `contact@tindata.com`), AND **its Supabase database connection is currently down** (`/api/health` returns **HTTP 503** with `TypeError: fetch failed`, causing `/learn` to show `0 of 9 roadmaps open` and `/learn/*` routes to crash with **HTTP 500**).

---

## 2. Strongest Opportunity

Jintu's sharpest opportunity is owning the **"honest execution layer" for Indian career switchers and Tier-2/3 students** across both tech **and** underserved non-tech/adjacent careers (`Data Analyst`, `Excel at Work`, `Medical Coding`, `Amazon Ads`, `Startup Finance`).

- **Market Pain:** India's graduate employability sits at **56.35%** (Wheebox ISR 2026) / **42.6%** (Mercer | Mettl Graduate Skill Index), while MOOCs like SWAYAM see **~4–5% completion (~95% dropout)** and self-taught YouTube learners drown in unstructured playlists ("tutorial hell"). Meanwhile, Indian bootcamps charge **₹30,000 to ₹4,00,000+** with aggressive placement marketing that the **CCPA Coaching Guidelines 2024** now penalize.
- **Why Jintu Fits:** `roadmap.sh` owns global developer flowcharts on desktop; `freeCodeCamp` owns coding; nobody owns **mobile-first, 5-minute daily execution roadmaps paired with plain-English Indian job guides** across practical white-collar & tech-adjacent roles—engineered from day one for **DPDP Act 2023**, **CCPA 2024**, and **Section 79 IT Act safe harbour**.

---

## 3. Biggest Weaknesses (Top 5)

1. **Live Production Outage:** `/api/health` fails (`503`), all `/learn/*` roadmap/holding routes crash (`500` after ~10s hang), and the 500 error boundary footer leaks `localhost:3000`.
2. **The "Perfectionism / Premature Over-Building" Trap:** The team shipped 48 major redesign commits (16 step types, glossary infra, decide infra, DSA switch, offline PWA, 3-tier status model) before getting **even 20 real beta users** through a complete roadmap. Worse, `BUILD-PLAN.md:29` proposes pulling all 9 already-populated roadmaps (`315/315` nodes complete in the 6-section model) offline behind `/learn/rebuilding` because only **6/315** nodes use the new `steps[]` format.
3. **Critical Security, Privacy & Data-Integrity Bugs:** `next@16.3.0` carries 5 critical unauthenticated RCE CVEs (`>=16.3.3` patched); `public_profiles` RLS + missing `.eq("user_id", user.id)` filters leak public users in DPDP exports (`export/route.ts:57`) and crash `getAccount()` with `PGRST116` (`lib/account.ts:81`) once 2+ users go public; `colleges` exposes `tpo_name`/`tpo_phone` to all logged-in users (`0001_identity.sql:39-42`); `/auth/callback` has an open redirect; `/api/share-card` and `sw.ts` (`/today`) have cross-user caching risks; and zero HTTP security headers exist.
4. **Core Habit-Loop & Navigation Regressions:** Desktop `/learn` and `/roles` render **double navigation** (`SiteNav` + `AppShell` sidebar) and `/profile` renders **triple chrome**; `/today` hides Streak, WeekStrip, Stats, and Upcoming once a user starts a 2nd roadmap (`today-screen.tsx:424`); `/review` is completely invisible on mobile and to habitual learners (`today-screen.tsx:396-414`); analytics is dead (`consented={false}` in `layout.tsx:100`); and `/admin/metrics` `ALLOWLIST` is empty.
5. **No Validated Monetization Path:** `/pricing` promises roadmaps, progress, and profiles stay free forever with zero ads and zero data selling, while `CLAUDE.md` bans credentials and employment claims—eliminating standard EdTech monetization without a validated B2B (TPO) or Pro-tool alternative yet.

---

## 4. Biggest Risks

| Risk Category | Specific Risk | Severity |
|---|---|---|
| **Execution / Opportunity Cost** | Burning another 2–3 months rewriting 309 nodes into `steps[]` with zero user retention data to prove the format works. | **Critical** |
| **Product / Retention** | Without certificates, peer accountability, or job pipelines, users may drop off after Day 3–7 just like MOOCs. | **High** |
| **Infrastructure / Cost** | Supabase free tier auto-pauses after 7 days of inactivity (likely why live prod is down/unreachable), and Vercel `iad1` → Supabase `ap-south-1` adds ~1–3s latency per SSR hit. | **High** |
| **Security & Legal Compliance** | Unpatched `next@16.3.0` CVEs, `public_profiles` leak, unreviewed DPDP/CCPA/Section 79 compliance (`LEGAL.md:299-336`), and `terms/page.tsx:86` overclaiming manual verification. | **High** |
| **Distribution / SEO** | Missing `/robots.txt` (404), 30 `force-dynamic` files killing SSG/ISR on `/roles/*`, canonical `/` bug on `/privacy`, and zero JSON-LD schema. | **High** |

---

## 5. What Needs to Be Fixed, Built, and Deferred

| Do Now (Fix Before Beta) | Build Lightly (For Public Launch) | Do NOT Build Yet (Wait for Validation) |
|---|---|---|
| Restore Supabase connectivity & upgrade to Supabase Pro (`$25/mo`, Mumbai) + Vercel `bom1` region (`vercel.json`) | Add `/robots.txt`, fix canonicals (`/privacy`, `/join`), OG inheritance, and remove `force-dynamic` from public `/roles/*` SEO routes | Phase 7 Dark Theme + `Mo*` Motion specs |
| Patch `next` (`>=16.3.3`) & `@sentry/nextjs`, fix `public_profiles` `user_id` filters, `colleges` RLS, `/auth/callback` open redirect, `sw.ts`/`share-card` caching, security headers | Add JSON-LD (`Course`, `FAQPage`, `BreadcrumbList`), custom OG images for `/roles/[slug]` & `/roles/compare/[slug]` | Phase 8 Pair Learning |
| Fix double/triple chrome (`SiteNav` vs `AppShell`), `/today` multi-roadmap & `/review` visibility, `ProgressDots` overflow, desktop error alert | Implement `/u/[handle]` via safe `SECURITY DEFINER` RPC (only if share loop proves needed) | Rewriting all 309 nodes into `steps[]` or building 68 bespoke roadmap illustrations |
| Wire PostHog `consented` state from DB, populate `/admin/metrics` `ALLOWLIST`, complete Resend SMTP + Supabase Auth console checklist | Add non-destructive upsert mode to `import-roadmap.mjs` before editing live roadmaps | Razorpay billing, AI chatbots/RAG, native mobile apps, or 1:1 mentor marketplace |
| Fix `check-links.mjs` (`status=eq.published` → `self_checked`/`practitioner_reviewed`), `notify.ts` honeypot, `0012` streak bugs, `next.config.ts` `pglite` bloat | Fix `data-analyst` missing 48 `editorNote`s & `/report` `contact@tindata.com` (merge `redesign` → `main`) | Custom user-generated roadmaps |

---

## 6. Estimated Effort, Launch Blockers & Readiness Criteria

- **Total Effort to Private Beta Readiness (Stage A):** **~5–7 focused engineering days** (fixes live outage, P0 security/CVEs, double chrome, `/today` + `/review` visibility, analytics/metrics, Auth SMTP).
- **Total Effort to Public Launch Readiness (Stage C):** **+5–7 days** (SEO/SSG caching, `bom1` latency fix, security hardening/rate limits, `/roles` polish, beta bug fixes).
- **Hard Launch Blockers (Must Be Zero Before Inviting Beta Users):**
  1. `/api/health` returns `200 OK` and all 9 roadmaps load in `<1.5s`.
  2. `next` patched (`>=16.3.3`), `public_profiles` export/query bugs fixed, `colleges` PII locked, `/auth/callback` & `/api/share-card` & `sw.ts` secured.
  3. Chrome duplication removed on `/learn`, `/roles`, `/profile`; `/today` & `/review` usable on mobile & multi-roadmap.
  4. Resend SMTP (`jintu.in` SPF/DKIM/DMARC) + Google OAuth linking tested end-to-end; `/admin/metrics` and consent-gated PostHog recording real user events.

---

## 7. Honest Founder-Level Verdict

### 1. Is Jintu worth pursuing?
**Conditional YES.** The thesis is sharp, culturally tuned to India (metered data, 2–10 min mobile sessions, non-tech & tech career guides, anti-scam honesty), and legally disciplined. However, **you have built far ahead of user validation.** You do not yet have proof that Indian learners will return on Day 3 and Day 7 for curated free links without certificates, cohorts, or job placement promises. Stop writing new infrastructure and test that exact behavioral hypothesis immediately.

### 2. Is the current MVP good enough for beta testing?
**No — not today.** Right now the live site's database is returning `503`/`500` on every roadmap, `redesign` (`6a00a21`) hasn't even been merged/deployed cleanly, analytics is hardcoded off (`consented={false}`), `/admin/metrics` blocks even the founder, and `public_profiles` + `next@16.3.0` carry live security/crash defects. **With 5–7 days of surgical P0 fixes, YES — it will be genuinely strong for a 30–50 user private beta.**

### 3. The Five Biggest Problems
1. **Live product outage** (`/api/health` 503, `/learn/*` 500, `localhost:3000` leak).
2. **Severe build-vs-validate imbalance** (48 redesign commits, 6/315 `steps[]` authored, considering hiding 9 finished roadmaps behind a holding page, zero beta metrics yet).
3. **Critical security & data-integrity flaws** (`next@16.3.0` RCEs, `public_profiles` cross-user leak/crash, `colleges` TPO PII leak, `/auth/callback` open redirect, `/today` & `/api/share-card` cache leaks).
4. **Habit-loop & navigation UX breaks** (double/triple nav chrome, `/today` stripping streak/stats on 2nd roadmap, `/review` hidden on mobile, dead analytics/metrics).
5. **Unproven retention & monetization model** (zero D3/D7 evidence and zero revenue validation).

### 4. The Ten Highest-Priority Improvements
1. **Restore Supabase DB & pin Vercel to `bom1` (Mumbai)** + upgrade to Supabase Pro (`$25/mo`) so the DB never auto-pauses.
2. **Patch `next` (`>=16.3.3`), `@sentry/nextjs`, and remove `@electric-sql/pglite` from `apps/web` runtime tracing.**
3. **Fix all P0 data/auth leaks:** `.eq("user_id", user.id)` in `lib/account.ts` & `export/route.ts`, lock `colleges` columns, fix `safeNextPath` + `/auth/callback`, add `Cache-Control: private, no-store` on `/api/share-card`, add `/today` & `/api/share-card` to `sw.ts` `PRIVATE_PATHS`, add HTTP security headers.
4. **Complete Auth v3 console checklist (`AUTH.md`)** (Resend custom SMTP, HIBP leaked-password toggle, 90d+ sessions, Google + email identity-linking test).
5. **Eliminate double/triple navigation chrome** across `(learning)` and `(auth)` layouts and fix `min-h-dvh` clipping under sticky `SiteNav`.
6. **Fix `/today` & `/review` habit loop:** Keep Streak/WeekStrip/Stats visible in multi-roadmap mode, expose `/review` on mobile & habitual states, fix `ProgressDots` overflow, fix desktop completion error display.
7. **Keep at least 3–4 completed roadmaps live (`self_checked`)** for beta (`git-and-github`, `data-analyst`, `excel-at-work`, `medical-coding`) rather than blanking the catalogue behind `/learn/rebuilding`.
8. **Enable measurement:** Fix `<AnalyticsProvider consented={...}>`, populate `/admin/metrics` `ALLOWLIST`, and merge `redesign` → `main`.
9. **Fix SEO blockers:** Add `app/robots.ts`, fix `/privacy` canonical & root OG inheritance, remove `force-dynamic` from public `/roles/*` pages, fix `"9 job guides"` homepage copy.
10. **Fix `scripts/check-links.mjs` (`0034` status update)** and `import-roadmap.mjs` non-destructive upsert before running public growth.

### 5. Minimum Viable Launch Scope
- **Public Wedge:** Homepage + `/roles` (60 role guides + 7 comparisons) + `/learn` with **3–4 open roadmaps** (`git-and-github`, `data-analyst`, `excel-at-work`, `medical-coding`) + legal pages (`/privacy`, `/terms`, `/refunds`, `/contact`, `/pricing`).
- **Core Loop:** Clean Google/Email Auth v3 → 18+ & DPDP consent → `/today` (1 primary action) → Lesson Reader (mixed `steps[]` + clean 6-section day fallback, click-to-load YouTube) → Server Streak + Points + Mobile-accessible `/review` → Consent-gated PostHog + `/admin/metrics`.

### 6. What Can Realistically Be Launched Within 7–14 Days
- **Days 1–7:** Fix live DB/Vercel region, patch security/CVEs/P0 bugs, fix double chrome + `/today`/`/review` UX, wire PostHog & `/admin/metrics`, finish Resend SMTP, merge `redesign` → `main`, and **launch Private Beta to 30–50 real users**.
- **Days 8–14:** Observe real D1/D3/D7 retention & `node_dropoff`, fix user-reported friction, ship SEO fixes (`robots.txt`, SSG `/roles/*`, canonicals, JSON-LD), and prepare **Public Launch (Days 15–21)**.

### 7. What Should Wait Until After Customer Validation
- **Phase 7 (Dark Mode & Motion)** and **Phase 8 (Pair Learning)**.
- **Rewriting all 309 nodes into `steps[]`** or commissioning **68 bespoke roadmap illustrations**.
- **Razorpay checkout / paid Pro tier build-out** (test demand via waitlist/concierge first).
- **B2B TPO portal build-out** (validate with 3–5 real college TPO interviews first).
- **AI tutor / RAG / custom roadmap builder / native mobile apps**.
