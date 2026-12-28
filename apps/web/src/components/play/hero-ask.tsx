"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/play/sound";
import { flame, person } from "./art";
import { Art } from "./art-svg";
import { Confetti } from "./confetti";

const FIRST_LESSON = "/play/upi-safety/1" as Route;

/**
 * The first thing on the site is a question, not a sentence about us.
 *
 * Both answers are real links to the lesson that explains them, so they work
 * before (or without) JavaScript; with it, the answer is shown in place.
 */
export function HeroAsk() {
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const reply = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (answer) reply.current?.focus({ preventScroll: true });
  }, [answer]);

  const choose = (a: "yes" | "no") => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    play(a === "no" ? "right" : "wrong");
    setAnswer(a);
  };
  const mood = answer === "no" ? "happy" : answer === "yes" ? "sad" : "";

  return (
    <>
      <div className="say">
        <h1>Anyone can learn anything.</h1>
        <div className="ask" aria-live="polite">
          {answer ? (
            <>
              <p ref={reply} tabIndex={-1}>
                {answer === "no" ? "Right! It just comes in." : "Oops! A PIN sends money out."}
              </p>
              <Link href={FIRST_LESSON} className="btn amber wide">
                Show me
              </Link>
            </>
          ) : (
            <>
              <p>Someone is paying you ₹2,000. Do you need your PIN?</p>
              <div className="yn">
                <Link href={FIRST_LESSON} className="btn" onClick={choose("yes")}>
                  Yes
                </Link>
                <Link href={FIRST_LESSON} className="btn" onClick={choose("no")}>
                  No
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
      {answer === "no" ? <Confetti /> : null}
      <Art
        className="cast"
        viewBox="0 0 620 430"
        label="A small flame character with people of all ages"
        inner={
          person("dada", 58, 372, 1.35, { l: "wave" }) +
          person("girl", 572, 368, 1.35, { l: "up", flip: 1 }) +
          person("kid", 158, 414, 1.02, { l: "up", r: "up" }) +
          person("dadi", 482, 412, 1.4, { r: "hold" }) +
          `<ellipse cx="318" cy="414" rx="82" ry="12" fill="#0c2a30" opacity=".25"/><g transform="translate(318 299) scale(1.72)"><g class="jo ${mood}">${flame(mood)}</g></g>`
        }
      />
    </>
  );
}
