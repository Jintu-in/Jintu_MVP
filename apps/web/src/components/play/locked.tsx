import type { Route } from "next";
import Link from "next/link";
import { padlock } from "./art";
import { Art } from "./art-svg";
import { TopNav } from "./top-nav";

/** A door that is not open yet, and the one tap that leads to opening it. */
export function Locked({ title, href, action = "Go" }: { title: string; href: Route; action?: string }) {
  return (
    <main className="cv">
      <TopNav />
      <div className="in locked">
        <Art viewBox="0 0 100 110" inner={padlock} />
        <h1 className="q">{title}</h1>
        <Link href={href} className="btn amber">
          {action}
        </Link>
      </div>
    </main>
  );
}
