import type { Metadata } from "next";
import { HomePage } from "@/components/play/home-page";
import { PlayRoot } from "@/components/play/play-root";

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
  return (
    <PlayRoot>
      <HomePage />
    </PlayRoot>
  );
}
