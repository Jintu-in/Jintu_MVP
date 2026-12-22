# 09 — Complete QA & Testing Report (Phase 8)

> **Testing Discipline:** Strictly read-only inspection against `https://jintu-mvp.vercel.app/` (Desktop `1280×800`, Mobile `390×844`) plus local static/unit/database test execution on `c:\Users\DELL\Desktop\Jintu\Jintu_MVP` (`redesign` `6a00a21`). Zero accounts created, zero forms submitted, zero emails sent, zero database mutations performed.

---

## 1. Smoke Test Report

### A. Local Automated Test & Guard Suite (Executed on `redesign` `6a00a21`)
| Command | Scope | Result | Details |
|---|---|---|---|
| `pnpm typecheck` | `@jintu/{contracts,notify,analytics,web}` | **PASS** | 4/4 packages clean |
| `pnpm lint` | All 5 workspace packages | **PASS** | 0 errors (12 `no-console` warnings in `apps/web/sandbox/`) |
| `pnpm test` | Unit & sandbox tests | **PASS** | **266 passed, 0 failed, 0 skipped** |
| `pnpm baseline:verify` | PGlite schema & DPDP/compliance rules | **PASS** | **49 passed, 0 failed** |
| `pnpm retention:verify` | PGlite streaks, TZ & points engine | **PASS** | **30 passed, 0 failed** |
| `pnpm schema:rules` | 36 migrations, 28 tables RLS & policies | **PASS** | All §7 schema rules pass |
| `pnpm claims` / `embeds` / `contrast` / `typography` | 228 / 209 / 179 files checked | **PASS** | 0 violations |
| `pnpm roles` / `glossary` / `licences` / `dead-modules` / `guards` / `env:templates` / `fn:imports` | Content & CI integrity guards | **PASS** | 60 roles, 7 comparisons, 494 links, 20 scripts verified |
| `pnpm audit --prod` | Production npm dependencies | **FAIL** | **53 prod vulns** (`7 critical`, `16 high`, `22 moderate`, `8 low`) |

### B. Live MVP Route Smoke Test (`https://jintu-mvp.vercel.app/`)
| Route | HTTP Status | Outcome |
|---|---|---|
| `/`, `/pricing`, `/contact`, `/privacy`, `/terms`, `/refunds`, `/report`, `/join` | **200** | Rendered (homepage initial `load` slow >10s in browser automation, DOM interactive ok). |
| `/learn`, `/learn?c=foundations` | **200** | Rendered, but **0 of 9 roadmaps open** (all `Coming soon`) due to DB outage. |
| `/roles`, `/roles?q=analyst`, `/roles/data-analyst`, `/roles/compare/product-roles` | **200** | Rendered cleanly. |
| `/today`, `/dashboard` | **307 → 200** | Properly redirected unauthenticated visitors to `/join?next=...`. |
| `/nonexistent-page-test` | **404** | Custom 404 page rendered. |
| `/sitemap.xml`, `/manifest.webmanifest` | **200** | Valid XML/JSON (sitemap missing `/learn/*` while DB down). |
| `/api/health` | **503** | **FAILED** — `database: query failed: TypeError: fetch failed`. |
| `/learn/data-analyst`, `/learn/git-and-github`, `/learn/rebuilding` | **500** | **CRASHED** after ~10s hang (`"This page could not load"`, footer leaks `localhost:3000`). |
| `/robots.txt` | **404** | **MISSING** — serves HTML 404 page. |

### C. E2E Suite Coverage Gap (`apps/web/e2e/smoke/smoke.spec.ts`)
- Covers 9 anonymous routes (`/`–`/terms`), axe-core check, JS-off hero check, and initial Tab focus.
- **Missing entirely:** Authenticated journeys (signup/login, onboarding, `/today`, `/learn/[slug]/[node]`, `/review`, `/settings/*`, `/profile/export`), `/roles/[slug]`, `/roles/compare/[slug]`, `/learn/rebuilding`, `/report`, and layout chrome assertions.

---

## 2. Functional Test Report

- **Live Catalogue & Roadmaps (`/learn`):** Broken in production—DB outage turns all 9 tracks into `Coming soon` and crashes `/learn/[slug]` & `/learn/rebuilding` (`500`). Search input and `"Tell me when ... opens"` bell buttons produced zero DOM/URL updates on live.
- **Role Search (`/roles`):** Query param `/roles?q=analyst` correctly filters 60 → 14 roles, but requires `Enter` with no submit button or live typing cue.
- **Code-Verified Functional Defects (`redesign` HEAD):**
  - `"On metered data?"` filter on `/learn/[slug]` (`roadmap-page.tsx:196-197, 258-313`) updates label text only and performs zero filtering.
  - `/onboarding/need` (`need-form.tsx:22-35, 91-96`) promises custom `/today` opening view, then routes to `/today` which ignores `need`.
  - `/today` (`today-screen.tsx:424, 462-481, 502-533`) hides Streak, WeekStrip, Stats, and Upcoming once 2+ roadmaps are started, and hides `/review` on mobile & habitual states (`L396-414`).
  - `step-reader.tsx:392-428` hides completion errors on desktop (`error` only inside `lg:hidden`).
  - `layout.tsx:100` hardcodes `<AnalyticsProvider consented={false}>` (PostHog never fires).
  - `profile/export/route.ts` fails on `notifications` (RLS blocked) and leaks `public_profiles` across users; `lib/account.ts:81` crashes once 2+ users enable public profiles.
  - `0012` `uncomplete_node` corrupts `streaks.total_days` on historical undos; `scripts/check-links.mjs:52` queries deprecated `status=eq.published` (0 rows).
  - `actions/notify.ts:38-42` honeypot rejects via Zod before handler runs.
  - Auth flows (`/join`, OTP, password reset, logout) were **not** exercised via submission on live per read-only rules; code inspection caught `/auth/callback` open redirect, unthrottled `requestOtp`, swallowed `Error`s in `actions/auth.ts`, and `config.toml` `/auth/reset` redirect mismatch.

---

## 3. Responsive Testing Report (`1280×800` Desktop vs `390×844` Mobile)

- **Passes:** Zero page-level horizontal overflow on tested public pages (`1264.8px <= 1280px`, `375.2px <= 390px`). `/roles/compare/product-roles` adapts comparison table into mobile cards cleanly.
- **Failures:**
  1. **Homepage hero pill overflow (`390×844` live):** `"Sales development representative (SDR / BDR)"` overflows the white hero card right border.
  2. **Mobile `PhoneTabBar` occlusion (`390×844` live):** Fixed bottom tab bar covers scrolled list items on `/roles` and `/roles/[slug]`.
  3. **91-day `ProgressDots` overflow (`today-screen.tsx:166-180`):** 91 flex dots + 4px gaps overflow 320–390px screens.
  4. **`min-h-dvh` clipping (`need-form.tsx:38`, `rebuilding/page.tsx:53`, `step-reader.tsx:285`):** Sticky 72px `SiteNav` pushes mobile bottom CTA bars below viewport fold.
  5. **Desktop Double/Triple Navigation Chrome:** `/learn`, `/roles`, `/roles/[slug]`, `/profile/saved` stack top `SiteNav` + left `DesktopSidebar`; `/profile` adds a second inline `<footer>`.

---

## 4. Accessibility Report

- **Positives:** 0 JS console errors on live; accessible form labels on `/roles` & `/join`; strong contrast tokens (`assert-contrast.mjs`) & fluid clamped headings (`assert-typography.mjs`); `da9a971` fixed the `"jjintu"` logo screen-reader label on `redesign`.
- **Issues:**
  1. **Mobile drawer touch targets (`390×844` live):** Links measure `34.5px` height (`< 44px` WCAG/mobile guideline).
  2. **Duplicate `<nav aria-label="Main">` landmark** on every double-chrome page (`SiteNav` + `DesktopSidebar`).
  3. **Empty hidden `<section>` & `<h2>`** + `.jreveal` hiding below-fold `<h2>` sections prior to scroll on `/`.
  4. **`/settings` missing visible `<h1>`** (`sr-only` only) and missing back button.
  5. **`manifest.ts:20` `theme_color: "#43b4c8"`** fails white Android status-bar icon contrast (`2.44:1` vs `#17758a` in `layout.tsx:80`).

---

## 5. Performance Report

- **Live Observation:** `/api/health` 503; `/learn/*` hangs ~10s before crashing 500; `/` initial document `load` exceeded 10s in Playwright smoke run.
- **Code/Architecture Findings:**
  1. **Cross-region latency (`bom1::iad1`):** Vercel `iad1` → Supabase `ap-south-1` measured ~0.98s warm / 3.13s cold (`PERFORMANCE_PLAN.md`); no `vercel.json` region pin.
  2. **30 `force-dynamic` files:** Kills SSG/ISR on `/roles/[slug]`, `/roles/compare/[slug]`, `/`, `/pricing`, `/sitemap.xml`.
  3. **Over-fetching & N+1:** `/today` runs 14+ queries + 3 `auth.getUser()` HTTP calls; `getRoadmap` pulls full 55 KB + JSONB trees for single nodes/sitemap/share-card.
  4. **Bundle bloat:** ~342 KB first-load JS (vs 130 KB goal) + `next.config.ts:40-42` tracing `@electric-sql/pglite` WASM across `"/**"`.

---

## 6. Security Findings Summary

Full register in [07-security-audit.md](file:///C:/Users/DELL/Desktop/Jintu/Jintu_MVP/docs/startup-audit/07-security-audit.md):
- **Critical:** `next@16.3.0` (5 Critical RCE CVEs) & `@sentry/nextjs` (Critical bypass) — 53 prod vulns total; `public_profiles` cross-user export leak & `PGRST116` crash; `colleges` TPO PII readable by all authenticated students.
- **High:** `/auth/callback` open redirect + `safeNextPath` control-char bypass; `/api/share-card` missing `private, no-store`; `sw.ts` caching `/today`; spoofable `X-Forwarded-For` + Auth email quota DoS; client `node_progress` point-minting & mutable `consents`; zero HTTP security headers.

---

## 7. Critical Bug Report

| Bug ID | Severity | Title & Reproduction | Root Cause (`file:line`) |
|---|---|---|---|
| **BUG-001** | **Blocker** | Live DB unreachable (`/api/health` 503, all `/learn/*` 500 after ~10s, footer leaks `localhost:3000`) | Supabase unreachable/paused or stale Vercel env; error fallback defaults to `localhost:3000`. |
| **BUG-002** | **Critical** | `next@16.3.0` & `@sentry/nextjs` Critical RCE/bypass CVEs (`pnpm audit --prod`) | Unpatched `next@16.3.0` (`>=16.3.3` needed) & `@sentry/nextjs@10.69.0`. |
| **BUG-003** | **Critical** | DPDP export leaks public `public_profiles` & errors on `notifications`; `getAccount()` crashes at 2+ public users | `export/route.ts:32,57,64` & `lib/account.ts:81` lack `.eq("user_id", user.id)`; `notifications` is service-role-only. |
| **BUG-004** | **Critical** | Signed-in students can read `colleges.tpo_name`/`tpo_phone` via PostgREST; `anon` fails on `public_colleges` | `0001_identity.sql:39-54,188` grants full `SELECT` on `colleges` to `authenticated` and none to `anon`. |
| **BUG-005** | **High** | Double/Triple navigation chrome across `/learn`, `/roles`, `/profile`, `/profile/saved` | `(learning)/layout.tsx` & `(auth)/layout.tsx` wrap pages that also render `<AppShell>`, plus inline `<footer>` on `profile/page.tsx:104-111`. |
| **BUG-006** | **High** | `/today` drops Streak, WeekStrip, Stats & Upcoming on 2+ roadmaps; `/review` invisible on mobile & habitual states | `today-screen.tsx:396-414, 424, 462-481, 502-533`. |
| **BUG-007** | **High** | Open redirect on `/auth/callback` (`/\evil.com`) & control chars in `safeNextPath` | `app/auth/callback/route.ts:19-32`, `packages/contracts/src/auth.ts:198-207`. |
| **BUG-008** | **High** | Cross-user cache leak on `/api/share-card` & Service Worker caching `/today` on shared phones | `share-card/route.tsx:41-88` (no `Cache-Control: private, no-store`); `sw.ts:40` omits `today`. |
| **BUG-009** | **High** | PostHog analytics permanently disabled (`consented={false}`); `<Analytics />` ignores DPDP consent; `/admin/metrics` blocked (`[]`) | `layout.tsx:100-101`; `admin/metrics/page.tsx:28-31`. |
| **BUG-010** | **High** | `0012` `uncomplete_node` corrupts `total_days`; client writes to `node_progress` bypass `complete_node`; `actions/progress.ts:45` uses deprecated RPC | `0012_progress_timezone_and_resume.sql:227-363`, `0003_progress.sql:37-46`. |
| **BUG-011** | **High** | Desktop lesson completion error invisible; `lesson-route` crashes on 0 steps | `step-reader.tsx:392-428` (`error` only in `lg:hidden`); `lesson-route.tsx:262` (`steps[index]!`). |
| **BUG-012** | **Medium** | `robots.txt` returns 404; `/privacy` canonical points to `/`; root `og:url="/"` leaks to `/roles/*` | Missing `app/robots.ts`; `privacy/page.tsx:5-9`; `layout.tsx:57-73`. |
| **BUG-013** | **Medium** | `"9 job guides across 10 fields"` copy bug; mobile hero pill overflow; empty `<section>`/`<h2>` | `homepage.tsx:356-358`; live `390×844` hero card. |
| **BUG-014** | **Medium** | Unwired `"On metered data?"` filter; broken `/onboarding/need` opening-view promise; broken `notify.ts` honeypot; broken `check-links.mjs` | `roadmap-page.tsx:258-313`; `need-form.tsx:22-35`; `notify.ts:38-42`; `check-links.mjs:52`. |
| **BUG-015** | **Medium** | Live `/report` shows `contact@tindata.com`; `/roles/compare/product-roles` shows raw `*markdown*`; `review_card_grade` uses `jintu_today()` | Live snapshot pre-`5c6fd42`; `comparison-page.tsx`; `0025_fix_review_card_grade_dead_call.sql:37`. |
