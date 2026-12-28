import type { Route } from "next";
import Link from "next/link";
import { Icon } from "./icons";
import { SoundButton } from "./sound-button";

/** The full-screen frame a lesson and a test share: close, progress, sound, one action. */
export function PlayerFrame({
  closeHref,
  progress,
  foot,
  tone,
  children,
}: {
  closeHref: Route;
  /** 0 to 1. */
  progress: number;
  foot?: React.ReactNode;
  tone?: "good" | "bad" | null;
  children: React.ReactNode;
}) {
  const percent = Math.round(progress * 100);
  return (
    <main className="play">
      <div className="top">
        <Link href={closeHref} className="ico" aria-label="Close">
          <Icon name="close" />
        </Link>
        <div
          className="bar"
          role="progressbar"
          aria-label="Progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <i style={{ width: `${Math.max(4, percent)}%` }} />
        </div>
        <SoundButton />
      </div>
      <div className="stage">{children}</div>
      <div className={`foot ${tone ?? ""}`} aria-live="polite">
        <div>{foot}</div>
      </div>
    </main>
  );
}
