import type { Metadata } from "next";
import { HomePage } from "@/components/play/home-page";
import { PlayRoot } from "@/components/play/play-root";
import { JsonLd } from "@/components/seo/json-ld";
import { getSiteUrl } from "@/lib/env";

/**
 * Home: one question to answer straight away, then what to learn today.
 * Nothing here reads the database or the visitor, so it is prerendered.
 */
const DESCRIPTION = "Short stories, quick games and a real final test. Free, from Jintu Academy.";

export const metadata: Metadata = {
  title: { absolute: "Jintu — anyone can learn anything" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Jintu — anyone can learn anything",
    description: DESCRIPTION,
    url: "/",
    siteName: "Jintu",
    locale: "en_IN",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function Page() {
  const origin = getSiteUrl().origin;
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Jintu",
      url: `${origin}/`,
      description:
        "A free, mobile-first learning platform with short interactive everyday skills, honest career guides, and step-by-step roadmaps.",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Jintu",
      url: `${origin}/`,
      potentialAction: {
        "@type": "SearchAction",
        target: `${origin}/learn?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <PlayRoot>
        <HomePage />
      </PlayRoot>
    </>
  );
}
