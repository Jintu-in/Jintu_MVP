# 06 — Full-Stack Engineering & Architecture Audit (Phase 5)

## 1. Architecture Overview

- **Monorepo (`pnpm` + Turborepo):**
  - `apps/web`: Next.js `16.3.0` (App Router, `--webpack` build for `@serwist/next`), React `19.2.8`, TypeScript strict, Tailwind CSS v4, Zod `4.4.3`, `@supabase/ssr`.
  - `packages/`: `@jintu/contracts`, `@jintu/notify` (WhatsApp/Standard Webhooks), `@jintu/analytics` (PII redaction), `@jintu/config` (ESLint, TS, Tailwind preset). *Note: `@jintu/db` documented in `README.md:42` & `ARCHITECTURE.md:125` does not exist.*
- **Database:** Supabase Postgres (`ap-south-1`, Mumbai) managed via 36 raw SQL migrations (`supabase/migrations/0001`–`0036`), 28 tables, RLS on every table, `SECURITY DEFINER` RPCs for points/streaks/auth limits, tested locally with PGlite (`assert-baseline.mjs` 49/49, `assert-retention.mjs` 30/30).
- **CI/CD & Repo Guards:** 10 static/PGlite guards wired into `.github/workflows/ci.yml` (`assert-guards-wired.mjs` verifies none are dropped), plus Vitest/node sandbox tests (266/266 passing) and anonymous Playwright + axe smoke tests.

---

## 2. Confirmed Engineering Bugs & Technical Debt

### Critical & High Bugs

1. **Live Production Database Connection Failure (`https://jintu-mvp.vercel.app/`):**
   - `/api/health` returns **HTTP 503** with `database: query failed: TypeError: fetch failed` while `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` report `set`.
   - Every `/learn/*` route (`/learn/data-analyst`, `/learn/git-and-github`, `/learn/rebuilding`) hangs ~10s and throws **HTTP 500**, whose error boundary footer leaks **`localhost:3000`**.
   - *Likely root causes to check in Vercel/Supabase console:* Supabase free-tier project auto-paused after 7 days of inactivity, stale/misconfigured Supabase URL/key in Vercel, or transient DNS/TLS failure from `iad1`.

2. **Cross-User Query & DPDP Export Bug (`lib/account.ts:81`, `profile/export/route.ts:32, 56-64`):**
   - `0013_account_settings.sql:113-116` allows `anon, authenticated` to `SELECT` any `public_profiles` row where `is_public = true`.
   - `lib/account.ts:81` runs `supabase.from("public_profiles").select("handle, is_public").maybeSingle()` **without `.eq("user_id", user.id)`**. Once **1** user goes public, every signed-in user sees that user's handle; once **2+** users go public, `maybeSingle()` throws `PGRST116` across `/today`, `/profile`, and `/settings`!
   - `profile/export/route.ts:57` runs `supabase.from(table).select(columns)` without `.eq("user_id", user.id)` (exposing all public `public_profiles` rows in every user's export), and queries `notifications` (service-role-only per `0005:18-21`), embedding `{ error: "permission denied for table notifications" }` in every export. It also ignores `config.toml:18`'s 1,000-row cap.

3. **Streak & Progress Database Integrity Bugs (`0012_progress_timezone_and_resume.sql` & `0025`):**
   - **Historical undo corrupts `total_days` (`0012:299-363`):** `uncomplete_node` decrements `activity_days` for `today` even if the node was completed on an earlier day, then unconditionally decrements `streaks.total_days` (`line 354`).
   - **Double-completion inflates `activity_days.nodes` (`0012:227-239`):** Re-completing an already-done node increments `nodes` to `2`.
   - **Timezone switching exploits streaks (`0012:74-86, 220-270`):** Changing `profiles.timezone` across UTC-11..UTC+14 moves `today` backward/forward to mint extra streak/total days in one minute.
   - **Deprecated RPC still called:** `apps/web/src/actions/progress.ts:45` calls `complete_day`/`uncomplete_day` (`0012:375-408`) instead of `complete_node`/`uncomplete_node`.
   - **`review_card_grade` status:** Crashed on `main` (`0008` called dropped `touch_streak`); fixed in `0025_fix_review_card_grade_dead_call.sql` on `redesign` (commit `c5a47f3`), though `0025:37` still uses `jintu_today()` (global IST) instead of `user_today(c.user_id)`.

4. **Dead Analytics & Unchecked Vercel Telemetry (`apps/web/src/app/layout.tsx:100-101`):**
   - `<AnalyticsProvider consented={false}>` permanently disables PostHog even when users opt in!
   - `@vercel/analytics` `<Analytics />` mounts unconditionally without checking DPDP analytics consent.

5. **Serverless Bundle Bloat (`apps/web/next.config.ts:30, 40-42` & `apps/web/package.json:18`):**
   - `outputFileTracingIncludes` traces `./sandbox/**` and `../../node_modules/.pnpm/@electric-sql+pglite@*/**` into **`"/**"`** (every serverless route), despite `sandbox/run-sql.mjs` no longer existing—bloating Vercel functions with ~10+ MB of WASM.
   - `transpilePackages` (`L30`) still references deleted packages `@jintu/ui` and `@jintu/grading`.

6. **Broken Link-Health Crawler (`scripts/check-links.mjs:52`):**
   - Still queries `&nodes.modules.roadmaps.status=eq.published`. Since migration `0034` replaced `'published'` with `'self_checked'` and `'practitioner_reviewed'`, the crawler silently checks **0 links** and passes! Also not scheduled in GitHub Actions.

7. **Broken Honeypot in `requestNotify` (`apps/web/src/actions/notify.ts:38-42`):**
   - `website: z.string().max(0).or(z.literal("")).optional()` fails Zod validation before `if (parsedInput.website) return { sent: true };` can execute.

8. **Swallowed User Messages vs. Raw DB Error Leaks:**
   - `actions/auth.ts` (`lines 85, 90, 138, 161, 193, 198, 222, 319`) and `lib/consent-events.ts:27` throw plain `Error` instead of `UserFacingError`, so `safe-action.ts:29-39` swallows wrong-OTP / rate-limit messages into `"Something went wrong on our end"`.
   - Conversely, `actions/account.ts`, `actions/requests.ts:103`, `actions/saves.ts:103`, and `/api/health/route.ts:95,102` expose raw Postgres error strings to clients.
   - `safe-action.ts:37` logs unexpected errors only to `console.error`, never calling `Sentry.captureException`.

9. **Other Code Bugs & Debt:**
   - `lesson-route.tsx:262`: `steps[index]!` crashes if `steps` is empty.
   - `lib/blocks.ts` vs `lib/steps.ts`: dual step-building models allow step counts to drift between `/today` and lesson views.
   - `lib/decisions.ts:76`: `getFounderLog()` returns raw `option_id` strings instead of human-readable option labels.
   - `lib/supabase/middleware.ts:62-69`: redirects *any* route with `?error=` or `?error_code=` to `/join`, risking side effects on unrelated URLs.
   - Missing `@jintu/db` generated TypeScript types: `lib/dashboard.ts` and `lib/roadmaps.ts` use brittle `as unknown as Row[]` casts.
   - `supabase/functions/send-sms/index.ts` & `@jintu/notify`: dormant today, missing `webhook-id` replay cache, `AbortSignal.timeout` on Meta Graph API fetch, and outer `try/catch` error logging.

---

## 3. Performance & Scalability Evaluation (1,000 vs. 10,000 Users)

### Can the Current Architecture Support 1,000 Users?
**Yes — with 4 low-cost fixes** (`bom1` region, Supabase Pro, removing `pglite` tracing, and memoizing `getUser()`). You do **NOT** need to migrate off Next.js + Supabase, add Redis, or introduce an ORM.

### Specific Bottlenecks & Scaling Plan

| Issue | Impact at 1,000 Users | Impact at 10,000 Users | Minimal, Low-Cost Fix |
|---|---|---|---|
| **Cross-continent `bom1::iad1` latency** (`PERFORMANCE_PLAN.md`, no `vercel.json`) | ~0.98s warm / 3.13s cold even on `/api/health`; ~1.5–4s SSR on Indian mobile 4G. | Severe mobile abandonment at evening peak. | Add `vercel.json` pinning default region to **`bom1` (Mumbai)** alongside Supabase `ap-south-1`. |
| **30 `force-dynamic` files** (`(home)`, `(marketing)`, `(learning)` layouts) | Destroys SSG/ISR (`generateStaticParams` on `/roles/*` disabled); hits origin & DB on every SEO bot/visitor. | Origin compute spikes & DB CPU saturation from crawler traffic. | Move viewer chip reading to a lightweight client hydration or split public layouts so `/`, `/pricing`, `/roles/*`, `/privacy`, `/terms` cache at the edge. |
| **Over-fetching `getRoadmap` + 14 queries on `/today`** (`lib/roadmaps.ts:304`, `lib/dashboard.ts:210`) | `/today` runs 14+ queries & fetches full JSONB (`steps`, `faq`, `quiz`) for every enrolled roadmap; `sitemap.ts` re-fetches every roadmap dynamically. | DB bandwidth & CPU bottleneck at 8–10 PM IST peak. | Add slim `getRoadmapShell()` / `getNode()` queries (no JSONB `steps` on dashboard/sitemap) + Next.js `unstable_cache`/`revalidateTag` on public roadmap trees. |
| **3x redundant `auth.getUser()` HTTP calls per `/today` load** (`proxy.ts`, `dashboard.ts`, `account.ts`) | Adds ~150–300ms per page load. | 150–450 Auth API req/s at peak risks Supabase Auth throttling. | Wrap `getUser()` in React `cache()` per request and skip `proxy.ts` refresh when no `sb-*` auth cookie exists. |
| **PostgREST `max_rows = 1000` silent truncation** (`config.toml:18`) | Heavy users (>1,000 `point_events` from flashcards) stop seeing accurate total points; `topSourceNames` breaks >1,000 resources. | Widespread point miscalculation & incomplete DPDP exports. | Add SQL `SUM(points)` / `GROUP BY` RPCs and paginate `export/route.ts`. |
| **Project-wide `100 emails/hr` cap & Gmail single sender** (`config.toml:224`) | 100+ signups in a single college demo hour hits `over_email_send_rate_limit`. | Complete signup outage during viral/SEO spikes. | Verify `jintu.in` in Resend (SPF/DKIM/DMARC), enable Turnstile CAPTCHA, raise SMTP quota. |
| **Destructive roadmap re-import (`scripts/import-roadmap.mjs:379`)** | Re-importing edits cascades and **wipes user `node_progress`, `review_cards`, `saved_resources`**. | Unacceptable production data loss. | Refactor `import-roadmap.mjs` to upsert by `(roadmap_id, module.position/slug, node.slug)` before editing any live roadmap. |
| **Missing indexes & ~342 KB JS bundle** | Minor query latency; heavy 4G parse time (vs 130 KB target). | Slow queries on `notifications(user_id)` & `node_progress(user_id, updated_at desc)`; unbounded `auth_attempts`/`link_checks`. | Add composite/FK indexes, `pg_cron` retention cleanup, and strip `pglite` from `apps/web`. |
