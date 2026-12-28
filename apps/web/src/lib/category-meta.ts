import type { Category } from "@/lib/catalogue-filters";
import type { RoleDomain } from "@/content/roles";

export interface CategoryMeta {
  headline: string;
  description: string;
  intro: string;
  /** Role domains linked from this category hub so searchers move smoothly
   *  between job clarity (/roles/*) and daily execution (/learn/*). */
  domains: RoleDomain[];
  faqs: { q: string; a: string }[];
}

/**
 * Editorial metadata and FAQ copy for the 7 live category hub pages at
 * `/learn/category/[category]`. Kept in sync with `CATEGORIES` from
 * `lib/catalogue-filters.ts` (matching migration 0038). Zero salary guesses,
 * zero unverified claims.
 */
export const CATEGORY_META: Record<Category, CategoryMeta> = {
  data: {
    headline: "Free Data & Analytics Roadmaps",
    description:
      "Free, step-by-step data and analytics roadmaps built from verified links — learn SQL, spreadsheets, dashboards and analysis in short daily lessons.",
    intro:
      "Most people start data analytics by saving ten different ten-hour playlists and stopping on day three. These roadmaps cut the noise into short daily sessions using checked free documentation, articles and click-to-load videos with data sizes shown upfront.",
    domains: ["data"],
    faqs: [
      {
        q: "Are Jintu's data and analytics roadmaps free?",
        a: "Yes. Reading every roadmap, lesson and curated link is free with no account required. Creating an optional account only saves your progress, streaks and review cards.",
      },
      {
        q: "Do I need a coding degree to start a data roadmap?",
        a: "No. Entry-level tracks begin with spreadsheets, business questions and plain SQL before introducing Python or deeper modelling.",
      },
      {
        q: "What is the difference between a data analyst and a business analyst?",
        a: "A data analyst answers questions by querying and cleaning datasets, while a business analyst focuses on requirements, processes and stakeholder alignment — sometimes without SQL. See our comparison page to pick the right fit.",
      },
    ],
  },
  software: {
    headline: "Free Software & Engineering Roadmaps",
    description:
      "Free, mobile-first software engineering roadmaps sequenced from official docs and trusted free resources — one calm daily lesson at a time.",
    intro:
      "Building software gets overwhelming when tutorials skip prerequisites or stack frameworks too fast. These tracks sequence official documentation, practical exercises and foundational tooling so you build real understanding instead of copying snippets.",
    domains: ["software"],
    faqs: [
      {
        q: "Should I learn Git and Linux before a backend roadmap?",
        a: "Yes — knowing how version control and the command line work makes every software track dramatically easier. Both foundation roadmaps are short and self-paced.",
      },
      {
        q: "Do these software roadmaps work on mobile data?",
        a: "Yes. Lessons stay short, reading comes first, and every embedded video is click-to-load with an estimated MB size shown before you press play.",
      },
      {
        q: "Do I get a certificate when I finish?",
        a: "No. Jintu tracks daily momentum and points for consistency, never fake completion certificates. Build projects and verify your skills through real code or recognised official exams.",
      },
    ],
  },
  business: {
    headline: "Free Business, Growth & Startup Finance Roadmaps",
    description:
      "Practical, zero-hype roadmaps for startup finance, retail media, growth and business roles — curated from free open resources.",
    intro:
      "Non-coding careers rarely get structured free roadmaps, pushing students toward expensive workshops before they even understand the job. These tracks cover real workplace skills like retail media, startup finance and operating judgement without hype.",
    domains: ["finance", "gtm", "marketing", "product", "operations", "other"],
    faqs: [
      {
        q: "Who are Jintu's business and growth roadmaps built for?",
        a: "College students, commerce and management graduates, early-career operators and founders who want practical skills without paying for hype-driven bootcamps.",
      },
      {
        q: "Are there role guides for banking, finance and startup jobs?",
        a: "Yes. Jintu includes plain-English guides covering financial analysis, FP&A, credit risk, investment banking, venture capital, product management, sales and marketing roles.",
      },
      {
        q: "Do these roadmaps promise a job or salary?",
        a: "No. We never promise placement, interviews or salary outcomes. The goal is honest role clarity and steady daily skill-building.",
      },
    ],
  },
  health: {
    headline: "Free Healthcare & Life Sciences Roadmaps",
    description:
      "Honest, free non-clinical healthcare roadmaps — including medical coding foundations — built for life-science and pharmacy graduates.",
    intro:
      "Many life-science, pharmacy and nursing graduates are pitched expensive private diplomas before they can even test whether a non-clinical field fits them. Start here with verified free references and plain explanations of how the work actually looks.",
    domains: ["health"],
    faqs: [
      {
        q: "Can I explore medical coding for free before paying for coaching or an exam?",
        a: "Yes. Jintu's roadmap lets you test the fundamentals and learn how ICD-10 and CPT coding work using free verified material. If you pursue certification later, we point you directly to official exam bodies.",
      },
      {
        q: "Does Jintu host copyrighted code books or paid course material?",
        a: "No. Jintu only links to and sequences publicly available resources and official documentation. We never re-host copyrighted material or exam dumps.",
      },
      {
        q: "What other non-clinical healthcare roles should I compare?",
        a: "Start with our comparison of medical coding, clinical research, pharmacovigilance and medical billing so you pick the track that matches your interests.",
      },
    ],
  },
  judgement: {
    headline: "Free Thinking & Decision-Making Roadmaps",
    description:
      "Learn structured thinking under uncertainty — probabilities, base rates, trade-offs and clear decision hygiene — in short daily lessons.",
    intro:
      "Technical tools change every few years; clear judgement under incomplete information stays useful across every role in business, product, finance and engineering. These short lessons focus on practical decision habits rather than abstract theory.",
    domains: ["product", "operations", "other"],
    faqs: [
      {
        q: "Who benefits from a thinking under uncertainty roadmap?",
        a: "Product managers, analysts, founders, finance professionals and anyone making calls with incomplete data and noisy feedback.",
      },
      {
        q: "How long does each daily lesson take?",
        a: "Most lessons are designed to fit into a single short sitting so you can read, reflect and practise a mental model during a commute or study break.",
      },
      {
        q: "Is there any prerequisite?",
        a: "None. Plain English, everyday examples and zero prior maths degree required.",
      },
    ],
  },
  everyday: {
    headline: "Free Everyday Skills Roadmaps — UPI Safety & Spoken English",
    description:
      "Practical, free everyday skills built for real life in India — spot UPI scams, speak clearer English at work, and learn through short daily practice.",
    intro:
      "Some skills matter before any job title: keeping your UPI account safe from scams and speaking clearly in everyday conversations or interviews. These short, practical tracks use simple stories, quick practice and plain English.",
    domains: ["other", "operations"],
    faqs: [
      {
        q: "Are Everyday Skills courses free on Jintu?",
        a: "Yes. Every short lesson, story and practice activity in Everyday Skills is free to read and try, built for mid-range Android phones and metered mobile data.",
      },
      {
        q: "What topics are included in Everyday Skills?",
        a: "Everyday Skills starts with UPI & digital payment safety and spoken English for daily life and work — practical habits you can apply the same day.",
      },
      {
        q: "Do I need prior experience to start?",
        a: "No. Everything is written in plain language with everyday Indian examples and zero jargon.",
      },
    ],
  },
  foundations: {
    headline: "Free Foundations Roadmaps — Git, Linux & Excel",
    description:
      "Master the universal workplace and engineering prerequisites — Excel, Git & GitHub, and the Linux command line — free and step by step.",
    intro:
      "Almost every modern career assumes you already know how to use spreadsheets cleanly, track changes with Git or navigate a terminal — yet few degrees teach them properly. These short, practical roadmaps close the gap fast.",
    domains: ["data", "software", "finance"],
    faqs: [
      {
        q: "Which foundation roadmap should I start with?",
        a: "Pick Excel if you are aiming at analytics, finance, operations or general office roles. Pick Git & GitHub and Linux if you are heading toward software engineering, cloud or data engineering.",
      },
      {
        q: "How long do foundation roadmaps take?",
        a: "They are intentionally compact — short enough to finish in a few weeks of steady daily sessions before moving into a full career track.",
      },
      {
        q: "Do I need an expensive laptop?",
        a: "Every lesson reads cleanly on a phone, and we keep video embeds click-to-load with estimated MB shown so you can control mobile data usage.",
      },
    ],
  },
};
