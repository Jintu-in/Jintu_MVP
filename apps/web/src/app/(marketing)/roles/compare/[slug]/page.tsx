import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComparisonPage } from "@/components/roles/comparison-page";
import { JsonLd } from "@/components/seo/json-ld";
import { COMPARISONS, comparisonBySlug } from "@/content/roles";
import { getSiteUrl } from "@/lib/env";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = comparisonBySlug(slug);
  if (!c) return {};
  const description = c.shortAnswer.slice(0, 300);
  return {
    title: c.title,
    // The short answer IS the description: it is what somebody searching
    // this question wants, and putting it in the snippet is honest rather
    // than a hook.
    description,
    alternates: { canonical: `/roles/compare/${c.slug}` },
    // Omit `images` so Next.js attaches sibling opengraph-image.tsx.
    openGraph: {
      title: c.title,
      description,
      url: `/roles/compare/${c.slug}`,
      type: "article",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = comparisonBySlug(slug);
  if (!c) notFound();

  const others = COMPARISONS.filter((x) => x.slug !== c.slug);
  const sameDomain = others.filter((x) => x.domain === c.domain);
  const differentDomain = others.filter((x) => x.domain !== c.domain);
  const related = [...sameDomain, ...differentDomain].slice(0, 4);

  const origin = getSiteUrl().origin;
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `What is the difference between ${c.title}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: c.shortAnswer,
        },
      },
      ...c.rows.map((r) => ({
        "@type": "Question",
        name: `What does a ${r.label} own?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${r.owns} Does not own: ${r.doesNotOwn}`,
        },
      })),
    ],
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: "Roles", item: `${origin}/roles` },
      { "@type": "ListItem", position: 3, name: c.title, item: `${origin}/roles/compare/${c.slug}` },
    ],
  };

  return (
    <>
      <JsonLd data={[faqSchema, breadcrumbSchema]} />
      <ComparisonPage comparison={c} related={related} />
    </>
  );
}
