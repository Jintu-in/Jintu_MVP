import { PlayRoot } from "@/components/play/play-root";

/** Playable courses and certificates. Each screen is its own whole page. */
export default function PlayLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <PlayRoot>{children}</PlayRoot>;
}
