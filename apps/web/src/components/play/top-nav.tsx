import Link from "next/link";
import { JintuWordmark } from "@/components/site/jintu-wordmark";
import { SoundButton } from "./sound-button";

export function TopNav({ children }: { children?: React.ReactNode }) {
  return (
    <nav className="topnav" aria-label="Main">
      <div className="in">
        <Link href="/" className="logo" aria-label="Jintu home">
          <JintuWordmark className="wm" aria-hidden />
        </Link>
        <SoundButton />
        {children}
      </div>
    </nav>
  );
}
