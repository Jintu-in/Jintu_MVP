# 08 — SEO, Marketing & Brand Positioning Strategy (Phase 7)

## 1. Technical SEO & Indexability Audit

| Check | Live / Code Status | Exact Evidence | Required Fix & Impact |
|---|---|---|---|
| **`robots.txt`** | **MISSING (HTTP 404)** | Neither `app/robots.ts` nor `public/robots.txt` exists; live `/robots.txt` returns HTML 404 page. | Add `apps/web/src/app/robots.ts` disallowing `/api/`, `/auth/`, `/settings/`, `/profile/`, `/today`, `/review`, `/join`, `/onboarding/`, `/admin/`, `/learn/rebuilding` and pointing `sitemap:` to `${getSiteUrl()}/sitemap.xml`. |
| **Static Caching & TTFB (`force-dynamic`)** | **BROKEN (Critical)** | `(home)/page.tsx:47`, `(marketing)/layout.tsx:17`, `(learning)/layout.tsx:13`, `(auth)/layout.tsx:16` (30 files total) set `force-dynamic` solely for `SiteNav`'s `getViewer()`, neutralizing `generateStaticParams` on `/roles/[slug]` & `/roles/compare/[slug]`. Plus Vercel `iad1` → Supabase `ap-south-1` adds ~1–3s latency. | Pin `vercel.json` region to `bom1`; decouple viewer cookie check from public layouts so `/`, `/pricing`, `/roles`, `/roles/[slug]`, `/roles/compare/[slug]`, and legal pages build/cache at edge (`ISR` or static). |
| **Canonical URLs** | **BUG on `/privacy`, `/join`, `404`** | `privacy/page.tsx:5-9` omits `alternates: { canonical: "/privacy" }`, inheriting `/` from `layout.tsx:45`! Live `/privacy` outputs `<link rel="canonical" href="https://jintu-mvp.vercel.app">`. | Add explicit self-referencing `alternates.canonical` on `/privacy` (and `noindex` + clean canonical handling on `/join` & error views). |
| **Open Graph & Twitter Inheritance** | **BUG on `/roles/*` & Legal** | `layout.tsx:57-73` sets root `openGraph` (`url: "/"`, title `"Jintu — learn anything, properly"`) & `twitter`. Pages omitting `openGraph` (`roles/[slug]`, `roles/compare/[slug]`, `contact`, `privacy`, `terms`) inherit root `og:url = "/"` and stale title! Pages setting `openGraph` without `twitter` (`pricing`, `learn/[slug]`) inherit stale root `twitter:title`. | Generate per-route `openGraph` + `twitter` metadata dynamically on `/roles/[slug]`, `/roles/compare/[slug]`, `/learn/[slug]`, and all marketing/legal routes; unify brand tagline copy (`"learn the skills for the job you want"` vs `"learn anything, properly"`). |
| **Custom OG Images** | **Partial** | Exist for `/`, `/learn/[slug]`, `/learn/[slug]/[node]` (though using old warm-ink hexes `#231f20`). **Missing** for `/roles/[slug]` and `/roles/compare/[slug]`. | Add dynamic Satori OG images (`opengraph-image.tsx`) for `/roles/[slug]` and `/roles/compare/[slug]` using redesign tokens (`#0C2A30`/`#43B4C8`) — huge boost for WhatsApp & LinkedIn sharing! |
| **JSON-LD Structured Data** | **MISSING (0 blocks)** | Zero `application/ld+json` schemas across the entire site. | Add `Organization`/`WebSite` + `FAQPage` on `/`, `Course`/`LearningResource` + `BreadcrumbList` on `/learn/[slug]`, `Article`/`BreadcrumbList` on `/roles/[slug]`. |
| **Meta Descriptions & Copy** | **Needs Polish** | `/roles/compare/product-roles` live description is 295 chars and cuts off mid-sentence (`"...not a career"`); raw `*markdown*` in prose; `homepage.tsx:356-358` says `"9 job guides across 10 fields"`. | Trim comparison descriptions to ≤155 chars, render `*italics*` properly, fix `"60 job guides across 10 fields"`. |
| **Sitemap (`sitemap.ts`)** | **Mostly Good** | Valid XML covering `/`, `/roles`, 60 roles, 7 comparisons, and live DB roadmaps/nodes (omitting `/learn/*` right now only because DB is down). Missing `lastModified` and uses `force-dynamic`. | Cache sitemap with `revalidate = 3600` + `lastModified` dates once DB is up. |
| **Core Web Vitals** | **Needs Attention** | ~342 KB first-load JS (budget 350 KB, target 130 KB); `.jreveal` keeps below-fold headings hidden pre-scroll; `bom1::iad1` TTFB ~1–3s. | Pin `bom1`, cache public SSR, fix `pglite` config, ensure `.jreveal` never hides near-fold LCP content. |

---

## 2. Brand Positioning & Messaging Kit (Honest, CCPA-Compliant)

### Positioning Statement
> **For Indian college students and early-career switchers (18+) who want practical digital and business skills without ₹50,000+ bootcamps or chaotic YouTube playlists, Jintu is the free, honest career and daily-roadmap platform that pairs realistic job guides with 5-to-10-minute daily learning paths built from the best free resources on the web.**

### Short Brand Description (For Social Bios, Press, Product Hunt)
> *Jintu helps you pick a real career and learn it in 10 minutes a day—for free. Honest guides to 60+ jobs, sequenced daily roadmaps from verified free resources, zero ads, zero placement-guarantee hype.*

### Five Tagline Suggestions
1. **"Know the job. Learn the skill. Ten minutes a day."** *(Balanced, outcome-focused without guaranteeing placement)*
2. **"Clear career guides. Daily free roadmaps."** *(Plain, Linear-like clarity matching Jintu's voice)*
3. **"Stop collecting playlists. Follow one daily roadmap."** *(Speaks directly to Indian YouTube "tutorial hell")*
4. **"Free, structured roadmaps for the job you actually want."** *(Close to current hero, tighter)*
5. **"Before you pay for a bootcamp, learn the foundation free."** *(Sharp anti-hype wedge for India)*

### Landing Page Improvements (Specific to `homepage.tsx`)
1. **Fix the count bug:** Change `"9 job guides across 10 fields"` → `"60 job guides across 10 fields"`.
2. **Make the hero card & roadmap list interactive:** Clicking `"Data analyst"` or `"Git & GitHub"` in the hero or roadmap table should navigate straight to `/roles/data-analyst` or `/learn/git-and-github`—reducing friction for high-intent visitors.
3. **Add a 1-line "Honest Promise" strip above the fold / near CTA:** *"100% free · No credit card · Built for mobile data (MB size shown on every video)"* — immediately differentiates from Scaler/UpGrad lead-gen traps.

---

## 3. Customer Acquisition, Content & Social Launch Strategy

### High-ROI Content & SEO Opportunities (Programmatic Wedge)
Jintu's **60 Role Guides + 7 Comparisons** are an under-leveraged SEO goldmine if cached statically:
- **Target Long-Tail Indian Search Intent:**
  - *"Medical coding salary and scope vs reality in India"* / *"How to learn medical coding free"* → `/roles/medical-coding` → `/learn/medical-coding`
  - *"Product manager vs program manager vs TPM India"* → `/roles/compare/product-roles`
  - *"Amazon Ads / retail media career roadmap"* → `/learn/amazon-ads`
  - *"Data analyst roadmap without expensive bootcamp"* → `/roles/data-analyst` → `/learn/data-analyst`
- **Action:** Write 4–6 foundational comparison guides over 30 days matching existing unlinked roadmaps (e.g., *Data Analyst vs Business Analyst*, *Medical Coding: What Institutes Don't Tell You Before You Pay ₹60,000*).

### Organic Distribution Channels (First 1,000 Users, ₹0 Ad Spend)
1. **Reddit (`r/developersIndia`, `r/Indian_Academia`, `r/IndiaCareers`, `r/CharteredAccountants`/`r/MBAIndia` where relevant):** Publish genuine, text-first breakdowns (no clickbait, zero fake accounts) answering recurring *"How do I start X without paying ₹1L?"* questions, linking transparently as the builder.
2. **LinkedIn Founder Storytelling:** Weekly plain-spoken posts from Saurav showing honest observations (e.g., *"Why 95% of MOOC learners drop out and how we designed 5-minute mobile lessons for 1.5GB/day data plans"*).
3. **YouTube Educator Co-Distribution:** Reach out to 15–20 independent Indian tech/Excel/finance creators whose videos are embedded (via official nocookie IFrame with their views/ads intact) and share their Jintu module link.
4. **Campus TPO / Student Club Seeding:** Offer 5–10 Tier-2/3 college placement cells a zero-cost starter kit (*"Send your 2nd/3rd year students these 4 free role guides + 2-week Git/Excel/Data daily tracks"*).

### Viral / Referral Strategy (Privacy-Safe, Zero Dark Patterns)
- **Fix `/api/share-card/[slug]/[node]`** (`Cache-Control: private, no-store`) and make the **Done-screen Share Card** ("Day 5 of Data Analyst on Jintu — 5-day streak") one-tap shareable to **WhatsApp Status / LinkedIn**.
- Frame sharing around **consistency milestones** (Day 1, Day 7, Module 1 finished) rather than fake certificates—turning daily momentum into organic peer curiosity.
