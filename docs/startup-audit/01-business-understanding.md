# 01 — Business Understanding (Phase 1)

## 1. Repository & Product Evolution

Inspection of `c:\Users\DELL\Desktop\Jintu\Jintu_MVP` (50+ git branches, 36 active migrations in `supabase/migrations/`, 23 archived migrations in `supabase/migrations.old/`) reveals **three distinct product eras**:

| Era | Timeframe | Core Concept | Evidence in Repo |
|---|---|---|---|
| **Era 1: Cohort Placement Sprint** | Early Aug 2026 (deleted) | Paid (₹499–₹999) 6-week placement sprints with AI-graded artifacts, peer review, readiness scores, Razorpay checkout, WhatsApp nudges, Phone OTP auth, and B2B TPO college dashboards. | `docs/ARCHITECTURE.md:14-53, 165-605`, `supabase/migrations.old/*`, `supabase/functions/send-sms/index.ts` |
| **Era 2: Free Roadmap Aggregator (`main`)** | Mid–Late Aug 2026 (`9dce764`) | Deliberate pivot deleting cohorts, grading, readiness scores, tiers, votes, credentials, and paid tiers (`CLAUDE.md:11-14`). Rebuilt as a free, mobile-first aggregator of third-party links into `roadmaps → modules → nodes`. | `CLAUDE.md:3-14`, `supabase/migrations/0001`–`0024`, `docs/COURSE_STANDARD.md` |
| **Era 3: Step-Engine Redesign (`redesign`)** | Oct–Nov 2026 (`6a00a21`, 48 commits ahead of `main`) | Visual & pedagogical overhaul: warm teal brand (`Bricolage Grotesque` + `Figtree`, `#0A3B46` / `#43B4C8`), 16 animal avatars, interactive card-based step reader (`Uni*` steps, FAQ, no-score quiz, `Decide`, `Glossary`), 3-level roadmap verification status, and `/learn/rebuilding` holding plan. | `design/jintu-design/{BUILD-PLAN,CHANGES,CURRENT-STATE,HANDOFF}.md`, `supabase/migrations/0025`–`0036` |

**Deployment Drift Observed:**
- `main` sits at `9dce764`; `redesign` sits at `6a00a21`.
- Live production (`https://jintu-mvp.vercel.app/`) is serving an **intermediate `redesign` snapshot** (around `a14c712`–`e6398b8`: it includes the redesigned `/learn`, `/roles`, and `/pricing` screens, but `/report` still displays `contact@tindata.com`, which was fixed in `5c6fd42`).
- Currently, **the live database link is broken** (`/api/health` returns `503`, `database: TypeError: fetch failed`), rendering the live learning catalogue unusable.

---

## 2. Core Business Questions Answered

### What exactly is Jintu?
A **free, 18+, mobile-first career guide and structured learning roadmap aggregator** (`CLAUDE.md:3-10`, `apps/web/src/app/(marketing)/pricing/page.tsx:94-160`). It helps adults choose a career path (via 60 role guides and 7 comparisons) and follow curated, daily-paced sequences of existing free internet resources (articles, documentation, YouTube videos) with self-checks, spaced-repetition review cards, streaks, and non-credential momentum points.

### What problem does it solve?
1. **Career opacity & hype:** Students and early-career switchers don't know what real jobs (e.g., *Program Manager vs Product Manager*, *Medical Coder*, *Amazon Ads Specialist*, *Data Analyst*) actually do day-to-day, or get misled by placement-guaranteed bootcamp marketing.
2. **Execution paralysis ("Tutorial Hell"):** Free educational content on YouTube and official docs is abundant, but unsequenced, overwhelming on a phone, and causes ~95% dropout when learners don't know *"what do I tap today in 5–10 minutes?"* (`CLAUDE.md:8-9`, `AUDIT-BRIEF.md:21-26`).
3. **Metered data & low-end device friction:** Heavy video-first LMSs and desktop flowchart tools fail mid-range Android users on limited 4G/5G data plans.

### Who experiences this problem?
Indian adults (18+) — specifically Tier-1/2/3 college students, recent graduates, and early-career workers looking to break into or switch roles — who read English as a second language, study primarily on Android phones in 2–10 minute pockets, and cannot afford (or distrust) ₹30,000–₹4,00,000 bootcamps (`AUDIT-BRIEF.md:21-26`, `homepage.tsx`).

### Why would someone use Jintu instead of existing alternatives?
- **Vs. YouTube / Google search:** Eliminates hours of searching, broken playlists, and uncertainty about order and readiness; pairs links with why-today context, common mistakes, and comprehension checks.
- **Vs. `roadmap.sh`:** Mobile-first daily step execution (not giant desktop node graphs), plain-English guidance, and non-software career tracks (`Data Analyst`, `Medical Coding`, `Amazon Ads`, `Startup Finance`, `Excel`).
- **Vs. Paid Indian Bootcamps (Scaler, UpGrad, GUVI, etc.):** ₹0 cost, zero sales calls, zero fake job guarantees, and bite-sized 5–10 min/day structure.

### What makes Jintu different?
1. **Strict Legal & Ethical Discipline Built Into CI:** Enforces Section 79 safe harbour (URLs + metadata only, zero third-party text/transcript storage via `assert-schema-rules.mjs`), CCPA compliance (no banned outcome claims via `assert-claims.mjs`), DPDP 18+ hard gate + append-only consent logs (`assert-baseline.mjs`), and YouTube nocookie + data-size-MB transparency (`assert-embeds.mjs`).
2. **Cross-Domain Career Pragmatism:** Covers underserved practical Indian white-collar tracks alongside tech, backed by 60 honest role guides.
3. **Habit-First Mobile Design:** Auth v3 non-expiring sessions (`AUTH.md:11-31`) + 2–10 min daily tasks + spaced-repetition flashcards (`review_cards`).

### What is the business model?
- **Current state:** **Pre-revenue Free B2C Consumer Product / Content Aggregator.** No payments, ads, or subscriptions exist (`pricing/page.tsx:94-160`).
- **Intended direction (unsettled):** `pricing/page.tsx:128-158` explicitly states monetization is not yet settled, while floating two future paths:
  1. **B2B Institutional / College TPO Group Dashboard** (colleges paying to see aggregate student progress).
  2. **Optional Paid Add-ons / 1:1 Mentoring** (*"only if enough people ask"*), while committing permanently that roadmaps, progress, and profiles stay free with no ads and no selling of user data.

### What should the first version actually deliver?
A fast, reliable, secure mobile-first web app (PWA) where a user can:
1. Discover a role (`/roles`, `/roles/[slug]`) and jump straight into a live roadmap (`/learn/[slug]`).
2. Sign up frictionlessly with Google or Email v3, pass the 18+ & DPDP gate, and land on a clear `/today` screen.
3. Complete 1 daily lesson in 2–10 minutes (with reliable progress, streak, and mobile review cards) without hitting 500 errors, double navigation bars, or dead links.

---

## 3. Verified Facts vs. Assumptions vs. Unanswered Questions

| Category | Verified Facts (Observed in Code/Docs) | Reasonable Assumptions | Unanswered Founder Questions |
|---|---|---|---|
| **Product & Scope** | 9 roadmaps (315 nodes) exist in `docs/roadmaps/*.mjs` and are 100% populated in the 6-section day format; only 6/315 nodes have new `steps[]`; 60 role guides + 7 comparisons exist. | The 315-node day format is sufficient to run a 30–50 user private beta immediately once live bugs are fixed. | **Q1:** Will you keep 3–4 complete roadmaps live (`self_checked`) for beta, or strictly enforce the `BUILD-PLAN.md:29` decision to hide all 9 behind `/learn/rebuilding`? |
| **Tech & Infra** | Stack is Next.js 16 + Supabase (`ap-south-1`) + Vercel (`jintu-mvp.vercel.app`); live `/api/health` is currently 503 (`TypeError: fetch failed`); `redesign` is 48 commits ahead of `main`. | Live outage is caused by a paused Supabase free-tier project or stale/revoked Vercel env vars; `iad1` → `ap-south-1` causes 1–3s latency. | **Q2:** Is Supabase currently on Free Tier (paused) and are `NEXT_PUBLIC_SITE_URL` / `SUPABASE_SECRET_KEY` configured in Vercel for `redesign`? |
| **Users & Traction** | `/admin/metrics` `ALLOWLIST` is empty (`[]`), PostHog is hardcoded `consented={false}` in `layout.tsx:100`, and no live DB rows are reachable. | Real organic traction and D3/D7 retention have not yet been measured in production. | **Q3:** Have any real learners used Jintu yet (via Notion/WhatsApp concierge or staging), and what did they struggle with? |
| **Monetization** | `/pricing` commits to free roadmaps/progress/profiles forever, no ads, and no data selling; Razorpay onboarding was never completed (`ARCHITECTURE.md:553`). | Jintu must monetize via B2B (TPO/employers), optional Pro productivity tooling, ethical affiliates, or mentoring marketplace. | **Q4:** Which 1–2 monetization hypotheses (College TPO dashboard vs. Pro learner subscription vs. mentoring) do you want to test first? |
| **Legal & Entity** | `docs/design/LEGAL.md` lists 13 unverified legal questions (`lines 299-336`) and notes zero lawyer review; `/contact` intentionally omits a registered address (`contact/page.tsx:8-13`). | Jintu does not yet have an incorporated legal entity / registered office / GST registration ready for payment gateways. | **Q5:** What is Jintu's legal entity status (sole proprietorship vs. Pvt Ltd) and timeline for lawyer review ahead of DPDP / Razorpay setup? |
| **Product Backlog** | `BUILD-PLAN.md` & `CHANGES.md` defer `/u/[handle]`, Phase 7 dark mode, Phase 8 pair learning, and email/WhatsApp reminder provider choice. | Deferring Phase 7, Phase 8, and bespoke illustrations speeds launch by weeks without hurting core learning value. | **Q6:** Confirm `hello@jintu.in` / Resend domain verification status for `jintu.in` and whether `/saved` stays `/profile/saved`. |

---

## 4. Major Documentation & Code Contradictions Found

1. **`README.md` is obsolete:** Still claims `apps/web` hasn't landed (`line 29`), describes Phase 0 Notion/WhatsApp ₹499 concierge (`lines 120-125`), and links to non-existent `docs/LEGAL.md` and `docs/decisions/`.
2. **`docs/design/LEGAL.md` & `docs/ARCHITECTURE.md` reflect Era 1:** `LEGAL.md` still references cohorts, phone-first auth, readiness scores, AI grading, TPO dashboards, and outcomes (`lines 98-100, 158-164, 245-258`).
3. **Conflicting Design Specs:** `CLAUDE.md:48-66` and `docs/design/PALETTE.md` forbid weights `600/700`, shadows, illustrations, and `#43B4C8` buttons; meanwhile `HANDOFF.md` and `packages/config/tailwind/preset.css` implement `Bricolage Grotesque`/`Figtree`, `600/700` weights, shadows, SVG illustrations/avatars, and `#43B4C8` CTA buttons (made accessible with `#06262C` `on-brand` text).
4. **`docs/COURSE_STANDARD.md` is stale:** §0 (`lines 18-44`) says `0/180` day fields populated (actually `315/315` are populated), §5 (`lines 252-262`) lists 4 categories including `marketing` (specs actually use 6 categories: `data`, `software`, `judgement`, `foundations`, `business`, `health`), and §11 (`line 453`) contradicts §6 (`line 306`) on interview question counts.
5. **Legal & Copy Contradictions in Live Code:**
   - `terms/page.tsx:86` claims every link *"was chosen and checked by a person"*, while `pricing/page.tsx:121` accurately says *"checked automatically, and dead ones replaced by hand"* (and `check-links.mjs` is currently broken).
   - `refunds/page.tsx:80-85` says *"This page and the pricing page state the same policy"*, yet `/pricing` no longer mentions refunds, and `/refunds` points to `privacy@jintu.in` instead of `hello@jintu.in`.
   - `LEGAL.md:171-174` & `privacy/page.tsx:139-142` state consent records are kept after withdrawal/deletion, whereas `BUILD-PLAN.md:106` & `CHANGES.md:115` specify full cascade deletion of all rows on `/settings/delete`.
   - `AUTH.md:111` sets password minimum to **10** chars (shipped in code, though `config.toml:197` still has `6`), while `BUILD-PLAN.md:101` & `CHANGES.md:133` say **8**.
   - `homepage.tsx:356-358` prints **`"9 job guides across 10 fields"`** (uses `totalRoadmapCount` instead of `ROLES.length` = 60).
   - `DEPLOY.md:60-65` claims `/`, `/pricing`, `/privacy`, and `/learn/[track]` are static/ISR, whereas 30 files force `dynamic = "force-dynamic"`.
