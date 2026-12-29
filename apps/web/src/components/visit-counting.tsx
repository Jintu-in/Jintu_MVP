"use client";

import { useEffect, useState } from "react";
import {
  clearGoogleCookies,
  loadGoogleTag,
  readAnswer,
  saveAnswer,
  type VisitAnswer,
} from "@/lib/visit-counting";

const BUTTON =
  "h-12 flex-1 whitespace-nowrap rounded-lg border border-brand-700 bg-white px-5 text-[15px] font-medium text-brand-700 sm:flex-none";

/**
 * Asks once per device. Google's tag loads only after a yes.
 *
 * `notice` is passed in from the server because importing @jintu/contracts
 * here would put zod in every page's first load.
 */
export function VisitCountingBar({ notice }: { notice: string }) {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    const answer = readAnswer();
    if (answer === "yes") loadGoogleTag();
    setAsk(answer === null);
  }, []);

  if (!ask) return null;

  const choose = (answer: "yes" | "no") => {
    if (saveAnswer(answer, notice) && answer === "yes") loadGoogleTag();
    setAsk(false);
  };

  return (
    <section
      aria-label="Visit counting"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink-200 bg-white px-5 py-4"
    >
      <div className="mx-auto flex max-w-[1060px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] leading-[1.5] text-ink-900">
          Can Google Analytics count your visit? Say yes only if you are 18 or older.{" "}
          <a className="text-brand-700 underline" href="/privacy#your-choices">
            Learn more
          </a>
        </p>
        <div className="flex gap-3">
          <button type="button" className={BUTTON} onClick={() => choose("no")}>
            No
          </button>
          <button type="button" className={BUTTON} onClick={() => choose("yes")}>
            Yes
          </button>
        </div>
      </div>
    </section>
  );
}

/** The way back, on the privacy page and in settings. */
export function VisitCountingControl({ notice }: { notice: string }) {
  const [answer, setAnswer] = useState<VisitAnswer>(null);
  useEffect(() => setAnswer(readAnswer()), []);

  const change = () => {
    const next = answer === "yes" ? "no" : "yes";
    if (!saveAnswer(next, notice)) return;
    if (next === "no") clearGoogleCookies();
    // A loaded tag cannot be unloaded, so a fresh page is what stops it.
    location.reload();
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-[15px] text-ink-900">
        Google Analytics is {answer === "yes" ? "on" : "off"} on this device.
      </span>
      <button type="button" className={BUTTON} onClick={change}>
        {answer === "yes" ? "Turn off" : "Turn on"}
      </button>
    </div>
  );
}
