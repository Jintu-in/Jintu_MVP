import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/app-shell";
import { StatusLabel } from "@/components/roadmap/status-label";
import { JsonLd } from "@/components/seo/json-ld";
import { COMPARISONS, ROLES } from "@/content/roles";
import { CATEGORIES, type Category } from "@/lib/catalogue-filters";
import { CATEGORY_META } from "@/lib/category-meta";
import { getDraftRoadmaps } from "@/lib/draft-roadmaps";
import { getSiteUrl } from "@/lib/env";
import { getMyMomentum } from "@/lib/momentum";
import { buildCatalogue } from "@/lib/planned-roadmaps";
import { listPublishedRoadmaps } from "@/lib/roadmaps";
import { getViewer, initialsFor } from "@/lib/session";

/**
 * Clean, indexable category SEO hub pages (`/learn/category/[category]`).
 *
 * `/learn?c=data` is useful for interactive filtering, but search engines
 * prefer clean paths with dedicated H1s, honest category context, linked role
 * guides, comparisons and FAQs. Matches the 6 live categories of migration
 * 0022 — no DB migration required.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.key }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.key === category);
  if (!cat) return {};
  const meta = CATEGORY_META[cat.key];
  return {
    title: `${cat.label} roadmaps`,
    description: meta.description,
    alternates: { canonical: `/learn/category/${cat.key}` },
    openGraph: {
      type: "website",
      title: `${meta.headline} · Jintu`,
      description: meta.description,
      url: `/learn/category/${cat.key}`,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${meta.headline} — free, curated roadmaps on Jintu.`,
        },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}

const ARROW_RIGHT = (
  <svg aria-hidden width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.key === category);
  if (!cat) notFound();
  const catKey: Category = cat.key;
  const meta = CATEGORY_META[catKey];

  const [published, drafts, viewer, momentum] = await Promise.all([
    listPublishedRoadmaps().catch(() => []),
    getDraftRoadmaps().catch(() => []),
    getViewer().catch(() => null),
    getMyMomentum().catch(() => null),
  ]);

  const catalogue = buildCatalogue(published, drafts).filter((r) => r.category === catKey);
  const openRoadmaps = catalogue.filter((r) => r.open);
  const plannedRoadmaps = catalogue.filter((r) => !r.open);
  const relatedRoles = ROLES.filter((r) => meta.domains.includes(r.domain)).slice(0, 8);
  const relatedComparisons = COMPARISONS.filter((c) => meta.domains.includes(c.domain)).slice(0, 4);
  const otherCategories = CATEGORIES.filter((c) => c.key !== catKey);

  const origin = getSiteUrl().origin;
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: meta.headline,
      description: meta.description,
      url: `${origin}/learn/category/${catKey}`,
      inLanguage: "en-IN",
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${cat.label} roadmaps on Jintu`,
      itemListElement: openRoadmaps.map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: r.title,
        url: `${origin}/learn/${r.slug}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: meta.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: "Roadmaps", item: `${origin}/learn` },
        { "@type": "ListItem", position: 3, name: cat.label, item: `${origin}/learn/category/${catKey}` },
      ],
    },
  ];

  return (
    <AppShell
      active="roadmaps"
      user={
        viewer
          ? {
              displayName: viewer.fullName ?? viewer.email ?? "You",
              initials: initialsFor(viewer),
              points: momentum?.totalPoints ?? 0,
              avatarAnimal: viewer.avatarAnimal,
              avatarColor: viewer.avatarColor,
            }
          : null
      }
    >
      <JsonLd data={structuredData} />
      <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-ink-500">
          <Link href="/learn" className="hover:text-ink-900">
            Roadmaps
          </Link>
          <span aria-hidden>/</span>
          <span className="text-ink-900">{cat.label}</span>
        </nav>

        <header className="flex flex-col gap-3">
          <div className="font-mono text-[11px] leading-none tracking-[.1em] text-link uppercase">
            Topic hub
          </div>
          <h1 className="t-page text-ink-900">{meta.headline}</h1>
          <p className="max-w-[65ch] text-[16px] leading-[1.65] text-pretty text-ink-600">
            {meta.intro}
          </p>
        </header>

        <section className="flex flex-col gap-4">
          <div className="font-mono text-[11px] leading-none tracking-[.1em] text-ink-500 uppercase">
            Roadmaps ({openRoadmaps.length} open{plannedRoadmaps.length ? ` · ${plannedRoadmaps.length} coming` : ""})
          </div>
          {openRoadmaps.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {openRoadmaps.map((r) => (
                <Link
                  key={r.slug}
                  href={`/learn/${r.slug}` as Route}
                  className="flex flex-col gap-2.5 rounded-[22px] bg-white p-5 text-ink-900 no-underline hover:bg-brand-50"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {r.status && r.status !== "draft" ? (
                      <StatusLabel
                        status={r.status}
                        reviewedByName={r.reviewedByName}
                        reviewedByTitle={r.reviewedByTitle}
                        reviewedOn={r.reviewedOn}
                      />
                    ) : null}
                    {r.weeks ? (
                      <span className="font-mono text-[12px] text-ink-500">~{r.weeks} weeks</span>
                    ) : null}
                  </div>
                  <h2 className="t-card text-ink-900">{r.title}</h2>
                  {r.summary ? (
                    <p className="text-[14px] leading-[1.55] text-pretty text-ink-600">
                      {r.summary}
                    </p>
                  ) : null}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-[13.5px] font-semibold text-link">
                    Open roadmap {ARROW_RIGHT}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-[22px] bg-white p-5">
              <p className="text-[14.5px] leading-[1.6] text-ink-600">
                No open roadmap in {cat.label} right now. Browse the role guides below or check the full catalogue.
              </p>
            </div>
          )}

          {plannedRoadmaps.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {plannedRoadmaps.map((r) => (
                <div key={r.slug} className="flex items-center justify-between gap-3 rounded-[20px] bg-white p-4">
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-ink-900">{r.title}</div>
                    <div className="mt-1 font-mono text-[12px] text-ink-500">
                      {r.status === "draft" ? "Being rebuilt" : "Coming soon"}
                    </div>
                  </div>
                  <Link
                    href={(r.status === "draft" ? `/learn/rebuilding?from=${r.slug}` : "/learn/rebuilding") as Route}
                    className="flex-none text-[13px] font-semibold text-link no-underline"
                  >
                    Notify me
                  </Link>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        {relatedComparisons.length > 0 ? (
          <section className="flex flex-col gap-3 border-t border-ink-100 pt-8">
            <div className="font-mono text-[11px] leading-none tracking-[.1em] text-ink-500 uppercase">
              Compare roles before you commit
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {relatedComparisons.map((c) => (
                <Link
                  key={c.slug}
                  href={`/roles/compare/${c.slug}` as Route}
                  className="flex min-h-13 items-center justify-between gap-3 rounded-[20px] bg-brand-50 px-4 py-3 text-[14px] leading-[1.35] font-semibold text-night-900 no-underline hover:bg-white"
                >
                  <span className="min-w-0 text-pretty">{c.title}</span>
                  <span aria-hidden className="flex-none text-ink-500">{ARROW_RIGHT}</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {relatedRoles.length > 0 ? (
          <section className="flex flex-col gap-3 border-t border-ink-100 pt-8">
            <div className="font-mono text-[11px] leading-none tracking-[.1em] text-ink-500 uppercase">
              Related role guides
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {relatedRoles.map((r) => (
                <Link
                  key={r.slug}
                  href={`/roles/${r.slug}` as Route}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-white px-4 text-[14.5px] font-medium text-ink-900 no-underline hover:bg-brand-50"
                >
                  <span className="min-w-0 truncate">{r.title}</span>
                  <span aria-hidden className="flex-none text-ink-500">{ARROW_RIGHT}</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="flex flex-col gap-4 border-t border-ink-100 pt-8">
          <div className="font-mono text-[11px] leading-none tracking-[.1em] text-ink-500 uppercase">
            Questions people ask
          </div>
          <dl className="flex flex-col gap-3">
            {meta.faqs.map((f) => (
              <div key={f.q} className="rounded-[20px] bg-white p-5">
                <dt className="text-[15px] font-semibold text-ink-900">{f.q}</dt>
                <dd className="mt-1.5 max-w-[65ch] text-[14.5px] leading-[1.6] text-pretty text-ink-600">
                  {f.a}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-3 border-t border-ink-100 pt-8">
          <div className="font-mono text-[11px] leading-none tracking-[.1em] text-ink-500 uppercase">
            Explore other topic hubs
          </div>
          <div className="flex flex-wrap gap-2">
            {otherCategories.map((c) => (
              <Link
                key={c.key}
                href={`/learn/category/${c.key}` as Route}
                className="flex min-h-11 items-center rounded-2xl border border-ink-100 bg-white px-4 text-[14px] font-medium text-ink-900 no-underline hover:bg-brand-50"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
