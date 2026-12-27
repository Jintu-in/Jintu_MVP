import type { Route } from "next";
import Link from "next/link";
import { JintuWordmark } from "@/components/site/jintu-wordmark";
import { PLAY_COURSES } from "@/content/play";
import { padlock } from "./art";
import { Art } from "./art-svg";
import { CertificateCard } from "./certificate";
import { HeroAsk } from "./hero-ask";
import { ENGLISH_TILE, HILLS, STEP_ART, TILE_ART, UPI_TILE } from "./home-art";
import { TILE_FILL } from "./tiles";
import { TopNav } from "./top-nav";

const BIG_ART: Record<string, string> = { "upi-safety": UPI_TILE, "spoken-english": ENGLISH_TILE };

const STEPS = ["Short animated stories", "Games, not reading", "A real final test"];

/** The whole home page. Few words on purpose: the pictures and the question do the work. */
export function HomePage() {
  return (
    <main>
      <section className="hero">
        <Art className="hills" viewBox="0 0 1200 360" inner={HILLS} stretch />
        <TopNav>
          <a href="#courses" className="btn">
            Courses
          </a>
        </TopNav>
        <div className="in">
          <HeroAsk />
        </div>
      </section>

      <section className="band" id="courses">
        <div className="in">
          <h2>What’s today?</h2>
          <div className="tiles">
            {PLAY_COURSES.map((c, i) => (
              <Link
                key={c.slug}
                href={`/play/${c.slug}` as Route}
                className={`tile ${i < 2 ? "big" : ""} ${TILE_FILL[c.slug]}`}
              >
                {BIG_ART[c.slug] ? (
                  <Art viewBox="0 0 330 220" inner={BIG_ART[c.slug]!} />
                ) : (
                  <Art viewBox="0 0 100 100" inner={TILE_ART[c.slug] ?? ""} />
                )}
                <span>
                  <b>{c.title}</b>
                  {c.certificateTitle ? `${c.lessons.length} lessons, test, certificate` : "Try lesson 1"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band steps">
        <div className="in">
          <h2>Watch. Play. Pass.</h2>
          <div className="three">
            {STEPS.map((name, i) => (
              <div key={name}>
                <Art viewBox="0 0 320 220" inner={STEP_ART[i]!} />
                <h3>{name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band prove">
        <div className="in">
          <div>
            <h2>Pass, and it’s yours.</h2>
            <p>10 questions. 8 to pass.</p>
            <Link href={"/play/upi-safety" as Route} className="btn amber">
              Start
            </Link>
          </div>
          <div className="lockwrap">
            <CertificateCard name="Your name" course="Using UPI safely" score={8} outOf={10} />
            <Art className="lk" viewBox="0 0 100 110" inner={padlock} />
          </div>
        </div>
      </section>

      <footer>
        <div className="in">
          <JintuWordmark className="wm" aria-hidden />
          <span>Jintu is made by Jintu Academy</span>
          <nav aria-label="More">
            <Link href="/join">Sign in</Link>
            <Link href="/learn">All roadmaps</Link>
            <Link href={"/jobs" as Route}>Skills for a job</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
