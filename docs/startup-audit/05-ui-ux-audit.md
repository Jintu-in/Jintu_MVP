# 05 — Complete UI/UX & Design Audit (Phase 4)

> **Evidence Sources:** Live browser audit of `https://jintu-mvp.vercel.app/` at Desktop (`1280×800`) and Mobile (`390×844`), combined with line-by-line inspection of `packages/config/tailwind/{preset,type-scale}.css`, `apps/web/src/app/`, and `apps/web/src/components/` on `redesign` (`6a00a21`).

---

## 1. Visual Design & Design System Assessment

### What Is Exceptionally Strong
1. **Modern, Calm, Non-Template Identity:** The `redesign` palette (`#0A3B46` / `#0C2A30` deep teals, `#EEF3F3` cool ground, `#43B4C8` accent paired with `#06262C` `on-brand` text at **6.51:1 WCAG AA contrast**) + `Bricolage Grotesque` headings + `Figtree` body + `JetBrains Mono` data labels feels like a serious, trustworthy product rather than generic AI-template gradients.
2. **Automated Accessibility & Typography Discipline:** `packages/config/tailwind/preset.css` annotates exact contrast ratios per token, guarded in CI by `assert-contrast.mjs` (`1,780` class blocks checked) and `assert-typography.mjs` (enforcing `clamp()` fluid display classes `.t-hero`–`.t-card`, `text-wrap: balance`, `62ch` max prose width, and no `<320px` overflow).
3. **Metered-Data Empathy:** `VideoFacade` shows estimated MB size on video embeds and click-to-load thumbnails, respecting mid-range Indian Android data constraints.
4. **Refined Scroll & Motion Hygiene:** `overflow-x: clip` preserves `position: sticky`, and `prefers-reduced-motion` cleanly disables transitions.

### Design System Conflict to Resolve in Docs (No Code Redesign Needed)
`CLAUDE.md:48-66`, `docs/AUDIT-BRIEF.md`, and `docs/design/PALETTE.md` still enforce the retired Era 2 system (Inter + JetBrains Mono, weights `400/500` only, no shadows, no illustrations, `#43B4C8` never on buttons). Meanwhile `design/jintu-design/HANDOFF.md` and `preset.css` shipped the Era 3 redesign (Bricolage Grotesque + Figtree, `500/600/700`, subtle card shadows, inline SVGs + 16 animal avatars, `#43B4C8` CTAs with dark `#06262C` text). **Keep the shipped `redesign` design system**—just update `CLAUDE.md` and archive `PALETTE.md`.

---

## 2. Page-by-Page UI/UX & Responsive Defects

### A. Navigation & Shell Architecture (Critical Defect)
1. **Double Navigation Chrome on `/learn`, `/learn/[slug]`, `/roles`, `/roles/[slug]`, `/profile/saved`:**
   - `(learning)/layout.tsx:22-28` and `(auth)/layout.tsx:25-31` wrap all child routes in `SiteNav` + `SiteFooter`.
   - Those pages **also** mount `<AppShell>` (`app-shell.tsx`), rendering **two simultaneous navigation bars on desktop** (top marketing `SiteNav` + 248px dark-teal `DesktopSidebar` with a **second Jintu wordmark** and second `<nav aria-label="Main">`) and stacking `SiteNav` above `PhoneTabBar` on mobile. Confirmed live on `/learn`, `/roles`, `/roles/data-analyst`.
2. **Triple Chrome on `/profile` (`(auth)/profile/page.tsx:38, 104-111`):**
   - Renders `SiteNav` + `AppShell` + an inline `<footer>` inside `<main>` + `SiteFooter`!
3. **Inconsistent Chrome Switching Across Core Tabs:**
   - `/today` (`app/today/page.tsx`) sits outside `(auth)` and renders **only** `AppShell` (no `SiteNav`/`SiteFooter`).
   - `/roles/compare/[slug]` sits inside `(marketing)` (no `AppShell`), while `/roles` and `/roles/[slug]` sit inside `(learning)` (with `AppShell`). Navigating `Today → Roadmaps → Roles → Compare` causes headers/footers to pop in and out.
4. **"Chromeless" Focused Flows Aren't Chromeless:**
   - `/review` (`(auth)/review/page.tsx:10-13`) and `/learn/.../quiz` (`quiz/page.tsx:7-9`) both state they are standalone chromeless tasks, yet inherit `SiteNav` + `SiteFooter`.
5. **Viewport Clipping (`min-h-dvh` Inside 72px Sticky `SiteNav`):**
   - `NeedForm` (`need-form.tsx:38`), `HoldingPage` (`rebuilding/page.tsx:53`), and mobile `StepReader` (`step-reader.tsx:285`) set `min-h-dvh` inside a 72px sticky header, pushing bottom mobile action bars 72px below the viewport fold.

### B. Homepage (`/`) — Live & Code Findings
1. **Copy Counter Bug (`homepage.tsx:356-358`):** Prints `{totalRoadmapCount} job guides across 10 fields` → **"9 job guides across 10 fields"** instead of `ROLES.length` (`60`).
2. **Mobile Pill Overflow (`390×844` live):** Inside the white `"What do you want to become?"` hero preview card, the `"Sales development representative (SDR / BDR)"` pill extends past the card's right edge.
3. **Fake-Interactive UI:** Hero role chips (`homepage.tsx:325-339`) and `"The roadmaps"` rows (`L593-612`, including `"Open now"`) look like clickable buttons/cards, yet are static `<span>`/`<div>` elements instead of `<Link>`s. Field tiles (`L377-380`) link to bare `/roles` instead of `/roles?domain=${field.domain}`.
4. **Empty Hidden Section & `.jreveal` Pre-Scroll Hiding (Live):** Live DOM shows an empty invisible `<section>` + `<h2>` between section 5 and FAQ, and `.jreveal` sets below-the-fold `<h2>` sections to `visible: false` until scrolled.
5. **Mobile Drawer Touch Targets (`390×844` live):** Mobile menu links measure **34.5px** tall (`<44px` minimum target guideline).

### C. `/learn` & `/learn/[slug]`
1. **Live Outage & Broken Controls (`https://jintu-mvp.vercel.app/learn`):** All 9 roadmaps show `Coming soon`; `Search roadmaps` and `"Tell me when ... opens"` produced no UI change on live (note: on `redesign` HEAD, `CatalogueSearch` uses a 200ms debounced `router.replace` on `onChange` and `PlannedCard` links to `/learn/rebuilding`, so live's failure likely stems from the stalled RSC/DB 500 failure or older snapshot).
2. **Unwired "On metered data?" Filter (`roadmap-page.tsx:196-197, 258-313`):** Clicking "Reads only" or "Videos only" only swaps helper text (`filterNote`)—it does **not** filter modules, days, or resources!
3. **Full-Page Reloads on Day Clicks (`roadmap-page.tsx:364`):** `DayRow` uses `<a href={d.href}>` instead of Next `<Link>`, dropping SPA transitions.
4. **500 Error Boundary Leak (Live):** When `/learn/*` crashes, the error footer renders `localhost:3000` instead of the live origin.

### D. `/roles`, `/roles/[slug]`, `/roles/compare/[slug]`
1. **Enter-Only Search Without Button or Hint (Live `/roles`):** Typing `"analyst"` in `Search 60 roles` does not filter until `Enter` is pressed, with no submit button or visual cue.
2. **Mobile Tab Bar Occlusion (`390×844` live):** Fixed bottom `PhoneTabBar` overlaps scrolled list rows at the bottom of `/roles`.
3. **Raw Markdown Asterisks (Live `/roles/compare/product-roles`):** Body prose renders literal `*what*`, `*why*`, `*whether it lands*`.

### E. `/today` Habit Dashboard (`apps/web/src/components/today/today-screen.tsx`)
1. **Multi-Roadmap Feature Blackout (`L424, 462-481, 502-533`):** Starting a 2nd roadmap (`multi === true`) **hides Streak card, WeekStrip, Stats grid, and UpcomingCard**. Users who explore two roadmaps lose their daily habit feedback!
2. **`/review` Unreachable on Mobile & Habitual States (`L396-414`):** The `"Start review"` prompt is ONLY rendered in `LapsedBody` AND inside `hidden lg:flex`. Mobile users and active daily learners never see due review cards on `/today`.
3. **91-Day `ProgressDots` Overflow (`L166-180, 444-448`):** Renders one `<div>` per day with `4px` gaps; `data-analyst` (91 days) overflows `320–390px` screens.
4. **Static Morning/CLI Copy:** Always greets `"Good morning, ${name}"` (`L117-118`) regardless of local time, and `NewBody` (`L280`) tells non-tech learners `"You type one command"`.

### F. Lesson Reader, Onboarding & Settings
1. **Desktop Completion Error Invisible (`step-reader.tsx:392-428` vs `431-436`):** Error banner (`role="alert"`) only renders inside `lg:hidden` mobile bottom bar; desktop users see silent failure if `setNodeDone` fails.
2. **Broken `need` Onboarding Promise (`need-form.tsx:22-35, 91-96`):** Promises *"Your home screen will open on: [choice]"*, then routes to `/today`, which ignores `need`.
3. **Missing `/settings` Heading & Back Button (`settings/page.tsx:21-22`):** Uses `sr-only` `<h1>` with no back button; inline edits (`DisplayNameRow`, `ProfileLinkRow`) display stale `initial` props after save (`settings-page.tsx:180-196, 257-274`).
4. **Dead `/u/[handle]` Preview Link (`settings-page.tsx:273, 290`):** Links to a route that does not exist yet (returns 404).
5. **Pre-Redesign Visual Drift:** `(marketing)/error.tsx`, `~offline/page.tsx`, and all 3 `opengraph-image.tsx` files still use old pre-redesign warm-ink hexes/radii; `manifest.ts:20` sets `theme_color: "#43b4c8"` (2.44:1 white-icon contrast failure) vs `layout.tsx` `#17758a`.

---

## 3. Unified Design System & UX Standardization Plan (Minimal Changes)

1. **Standardize Two Clean Shell Modes:**
   - **Marketing Shell (`SiteNav` + `SiteFooter`):** `/`, `/pricing`, `/contact`, `/privacy`, `/terms`, `/refunds`, `/report`, `/join`.
   - **App Shell (`AppShell` — `DesktopSidebar` + `PhoneTabBar`):** `/today`, `/learn`, `/learn/[slug]`, `/roles`, `/roles/[slug]`, `/roles/compare/[slug]`, `/profile`, `/profile/saved`, `/settings/*` (or move `/learn` + `/roles` cleanly into `(app)` layout without `(learning)`'s `SiteNav`+`SiteFooter`).
   - **Focused Shell (Back button + minimal header, no footer):** `/learn/[slug]/[node]`, `/learn/[slug]/[node]/quiz`, `/review`, `/onboarding/*`.
2. **Standardize Mobile Touch Targets:** Enforce `min-h-11` (`44px`) on mobile nav drawer items (`site-nav-menu.tsx`) and add bottom padding (`pb-24`) above `PhoneTabBar`.
3. **Cap `ProgressDots`:** Group 91-day roadmaps by module dots (`<= 20`) or render a segmented progress bar (`h-2 rounded-full`) instead of 91 individual flex items.
