# 11 — Launch Strategy & Execution Roadmap (Phase 10)

## 1. Four-Stage Launch Plan

### Stage A: Internal Readiness (Days 1–7)
*Objective: Eliminate the live outage, P0 security/crash defects, chrome/UX regressions, and blind observability.*
1. **Infrastructure & Live Recovery:** Unpause/fix Supabase DB (`ap-south-1`), upgrade to Supabase Pro (`$25/mo`), add `vercel.json` pinning region to `bom1`, verify `NEXT_PUBLIC_SITE_URL`, `SUPABASE_SECRET_KEY`, Resend custom SMTP (`jintu.in` SPF/DKIM/DMARC), Google OAuth redirect URLs, and HIBP password screening (`AUTH.md:149-176`).
2. **Security & Bug Fixes:** Patch `next` (`>=16.3.3`) & `@sentry/nextjs`; fix `public_profiles` `user_id` filters (`lib/account.ts:81`, `export/route.ts:57,64`); lock `colleges` columns; fix `/auth/callback` & `safeNextPath` open redirects; add `private, no-store` on `/api/share-card`; add `/today` & `/api/share-card` to `sw.ts` `PRIVATE_PATHS`; configure HTTP security headers; remove `pglite` from `apps/web` runtime tracing.
3. **Core UX Fixes:** Strip duplicate `SiteNav`+`SiteFooter` from `AppShell` routes (`/learn`, `/roles`, `/profile`, `/profile/saved`) and inline `<footer>` on `/profile`; fix `/today` multi-roadmap visibility (`Streak`/`WeekStrip`/`Stats`) & surface `/review` on mobile/habitual views; fix desktop lesson completion error banner & 0-step guard; fix `need-form` broken promise.
4. **Measurement & Branch Sync:** Wire real DB `analytics` consent into `<AnalyticsProvider>` (and gate Vercel Analytics), populate `/admin/metrics` `ALLOWLIST` with Saurav's user ID, fix `data-analyst`'s 48 missing `editorNote`s, merge `redesign` → `main`, and verify **4 core roadmaps** (`git-and-github`, `data-analyst`, `excel-at-work`, `medical-coding`) load cleanly end-to-end.

### Stage B: Private Beta (Days 8–14)
*Objective: Observe 30–50 real target users completing Days 1–7 and measure whether Jintu's habit loop actually works.*
1. **Recruit 30–50 ICP Beta Users:** ~10–15 learners each across `Git & GitHub`, `Data Analyst`, `Excel at Work`, and `Medical Coding` via direct LinkedIn DMs, 2–3 college coding/placement clubs, and targeted Reddit comments.
2. **Daily Telemetry Watch (`/admin/metrics` + PostHog + `help_requests`):**
   - Watch **Time to First Day** (must be `<15 min` after signup; if longer, `profiles.phone` onboarding friction is likely dropping users!).
   - Watch **`node_dropoff`** (which exact Day 1 / Day 2 / link causes people to quit?).
   - Read every `help_requests` submission and broken-link report daily.
3. **Qualitative Discovery:** Conduct 8–10 short 15-minute calls/WhatsApp chats with beta users (specifically interviewing both 5+ day streak users AND Day-1 dropouts) to test:
   - Did `steps[]` (Git Day 2 / Med Coding / Excel) convert noticeably better than the 6-section day format?
   - Was phone number signup a turn-off?
   - What made them return—or stop returning—on Day 3?

### Stage C: Public Launch (Days 15–21)
*Objective: Open organic acquisition cleanly once beta retention & reliability thresholds pass.*
1. **Technical SEO Ship:** Deploy `app/robots.ts`, fix `/privacy` canonical & root OG/Twitter inheritance, add dynamic OG cards for `/roles/[slug]` & `/roles/compare/[slug]`, remove `force-dynamic` from public `/roles/*` pages for edge SSG, add JSON-LD schemas, fix `"9 job guides"` homepage count & interactive chips/links, trim comparison meta descriptions & fix `*markdown*` rendering.
2. **Operational Hardening:** Refactor `import-roadmap.mjs` to non-destructive upsert (so content fixes never erase beta user progress!), fix `scripts/check-links.mjs` (`0034` statuses) and schedule weekly link checks via GitHub Actions, fix `0012` `uncomplete_node` streak math & lock direct `node_progress` writes.
3. **Public Launch Distribution:** Publish launch stories on LinkedIn, `r/developersIndia`, `r/Indian_Academia`, Peerlist / Product Hunt; message 15–20 featured Indian YouTube educators whose videos are embedded in the live roadmaps; publish clear support channel (`hello@jintu.in` + in-app `help_requests` alerts).

### Stage D: Post-Launch Growth & Validation (Days 22–30)
*Objective: Fix the worst drop-off points, compound SEO, and run monetization validation interviews.*
1. Optimize the top 5 highest-dropoff nodes identified by `node_dropoff`.
2. Ship `/u/[handle]` (if beta users actively request sharing public profiles) or deepen `steps[]` **only on the roadmaps with proven organic demand**.
3. Interview 5 Tier-2/3 college TPOs and survey 7-day-streak users on willingness to pay for **Jintu Pro** / **TPO cohort dashboards** / **1:1 reviews**.

---

## 2. Measurable Launch KPIs & Gate Criteria

| Metric | Source | Private Beta Gate (Day 14) | Public Launch Target (Day 30) |
|---|---|---|---|
| **Uptime & `/api/health`** | Vercel / health endpoint | **100% 200 OK**, p95 TTFB `< 500ms` (Mumbai) | `>= 99.9%` uptime, 0 unhandled 500s |
| **Signup → Day 1 Activation** | `/admin/metrics` (`time_to_first_day`) | `>= 35%` complete Day 1 within 24h | `>= 45%` complete Day 1 within 24h |
| **D3 Retention** | `/admin/metrics` (`retention_cohorts`) | `>= 20%` | `>= 25%` |
| **D7 Retention** | `/admin/metrics` (`retention_cohorts`) | `>= 12%` (if `<8%`, pause growth & fix Day 1–3) | `>= 15%` |
| **Link Health** | `check-links.mjs` | `100%` pass on live tracks | `>= 99%` valid URLs weekly |
| **Organic Acquisition & CAC** | PostHog / Search Console | 30–50 beta signups, **₹0 CAC** | 300–500 signups, **₹0 paid CAC** |
| **User Satisfaction (PMF Pulse)** | Beta 1-question survey | `>= 35%` "very disappointed" if Jintu disappeared | `>= 40%` + qualitative testimonials (with written consent!) |

---

## 3. Execution Timeline: 7-Day, 14-Day & 30-Day Roadmap

### Days 1–7 (Fix & Stabilize → Private Beta Live)
- **Day 1:** Fix live Supabase DB connection + Supabase Pro + `vercel.json` `bom1`; verify `AUTH.md` Resend SMTP + OAuth + HIBP.
- **Day 2:** Upgrade `next` (`>=16.3.3`) + `@sentry/nextjs`, remove `pglite` tracing, fix `public_profiles`, `colleges` RLS, `/auth/callback`, `/api/share-card` cache, `sw.ts` `PRIVATE_PATHS`, security headers.
- **Day 3:** Fix double/triple chrome (`SiteNav` vs `AppShell`) across `(learning)` and `(auth)`, fix `min-h-dvh` offset, fix desktop completion error & 0-step guard.
- **Day 4:** Fix `/today` multi-roadmap & mobile `/review` visibility, `ProgressDots` overflow, `/onboarding/need` broken promise, and hide dead `/u/[handle]` & metered-data theatre.
- **Day 5:** Wire PostHog consent + `/admin/metrics` `ALLOWLIST`, fix `homepage.tsx` `"60 job guides"`, fill 48 `editorNote`s in `data-analyst`, merge `redesign` → `main`, run full Playwright + security smoke checks.
- **Days 6–7:** Invite first **30–50 Private Beta users** across 4 live roadmaps (`git-and-github`, `data-analyst`, `excel-at-work`, `medical-coding`).

### Days 8–14 (Observe Beta & Ship SEO Foundations)
- **Days 8–10:** Monitor `/admin/metrics` daily; conduct 8–10 beta user interviews; fix immediate Day-1 UX/onboarding friction (evaluate making `phone` optional if signup drop-off >30%).
- **Days 11–14:** Ship `app/robots.ts`, fix `/privacy` canonical, fix `openGraph`/`twitter` metadata inheritance, remove `force-dynamic` from `/roles/*` static pages, add JSON-LD & `/roles/*` OG cards, fix `check-links.mjs` + `import-roadmap.mjs` upsert safety.

### Days 15–30 (Public Launch & Validation)
- **Days 15–17:** Public Launch across LinkedIn, Reddit, Product Hunt/Peerlist, and featured YouTube creators; submit `sitemap.xml` to Google Search Console.
- **Days 18–24:** Fix top `node_dropoff` bottlenecks identified by live cohort data; add `0012` streak anti-cheat migration + PostgREST `SUM()` RPCs + `help_requests` email alert.
- **Days 25–30:** Run 5 TPO discovery calls + Pro willingness-to-pay survey; review D7/D14 retention data and decide Q1 2027 roadmap (deepen `steps[]` vs B2B TPO pilot vs Pro tier).
