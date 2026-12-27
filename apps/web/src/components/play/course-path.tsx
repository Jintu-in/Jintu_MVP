"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useState } from "react";
import { isOpen, usePractice } from "@/lib/play/local-state";
import { play } from "@/lib/play/sound";
import { lamp, padlock, seal } from "./art";
import { Art, Flame } from "./art-svg";
import { TopNav } from "./top-nav";

const STEP = 135;
const xOf = (i: number) => (i % 2 ? 320 : 140);
const yOf = (i: number) => 20 + i * STEP;

/** A lamp for each lesson, then the final test or the rest of the roadmap. */
export function CoursePath({
  course,
  title,
  lessons,
  hasTest,
  rest,
}: {
  course: string;
  title: string;
  lessons: string[];
  hasTest: boolean;
  /** The days of its roadmap that are read, not played yet. */
  rest: { days: number; open: boolean } | null;
}) {
  const { practice, update } = usePractice(course);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const total = lessons.length;
  const firstUnlit = lessons.findIndex((_, i) => !practice.done.includes(i));
  const allLit = firstUnlit < 0;
  const now = practice.redo ?? (allLit ? total : firstUnlit);
  const height = yOf(total) + 170;
  const road = lessons
    .map((_, i) => {
      const [y, next] = [yOf(i) + 60, yOf(i + 1) + 60];
      return `C${xOf(i)} ${(y + next) / 2} ${xOf(i + 1)} ${(y + next) / 2} ${xOf(i + 1)} ${next}`;
    })
    .join("");

  const say = !hasTest
    ? allLit
      ? "Lamp lit! Now read on"
      : "Play the first lesson"
    : practice.passed
    ? "You did it!"
    : practice.redo !== null
      ? "Play one lesson again, then retry the test"
      : allLit
        ? "All lit. Take the test!"
        : "Light every lamp";

  const stop = (i: number, open: boolean, href: string, locked: string, name: string, state: string, go: string | null, picture: React.ReactNode) => {
    const props = {
      className: `stop ${i === now ? "now" : ""} ${open ? "" : "off"}`,
      style: { left: `${xOf(i) / 4.6}%`, top: yOf(i) },
    };
    const inside = (
      <>
        {picture}
        <span>{name}</span>
        {state ? <i className="quiet">{state}</i> : null}{" "}
        {go ? <span className="go">{go}</span> : null}
      </>
    );
    return open ? (
      <Link key={i} href={href as Route} {...props} onClick={() => play("tap")}>
        {inside}
      </Link>
    ) : (
      <button
        key={i}
        type="button"
        {...props}
        onClick={() => {
          play("wrong");
          setToast(locked);
        }}
      >
        {inside}
      </button>
    );
  };

  return (
    <main className="path">
      <TopNav />
      <div className="head in">
        <h1 className="q">{title}</h1>
        <p>{say}</p>
      </div>
      <div className="road" style={{ height }}>
        <svg className="line" preserveAspectRatio="none" viewBox={`0 0 460 ${height}`} aria-hidden>
          <path
            d={`M${xOf(0)} ${yOf(0) + 60}${road}`}
            fill="none"
            className="stroke-brand-700"
            strokeWidth="26"
            strokeLinecap="round"
          />
        </svg>
        {lessons.map((name, i) => {
          const lit = practice.done.includes(i);
          const open = isOpen(practice, i);
          return stop(
            i,
            open,
            `/play/${course}/${i + 1}`,
            "Finish the lesson before this one",
            name,
            lit ? "done" : open ? "" : "locked",
            i === now ? (lit ? "Again" : "Start") : null,
            <Art className="lamp" viewBox="-56 -62 112 100" inner={lamp(lit, i === now)} />,
          );
        })}
        {hasTest ? stop(
            total,
            practice.passed || (allLit && practice.redo === null),
            practice.passed ? `/play/${course}/certificate` : `/play/${course}/test`,
            practice.redo !== null ? "Play the marked lesson again first" : "Light every lamp first",
            practice.passed ? "Certificate" : "Final test",
            practice.passed || (allLit && practice.redo === null) ? "" : "locked",
            now === total ? (practice.passed ? "See it" : "Start") : null,
            practice.passed ? (
              <Art className="lamp" viewBox="-60 -60 120 130" inner={seal} />
            ) : (
              <Art className="lamp" viewBox="0 0 100 110" inner={padlock} />
            ),
          )
          : stop(
              total,
              Boolean(rest?.open),
              `/learn/${course}`,
              "These days are not open yet",
              rest ? `${rest.days} more days` : "More soon",
              rest?.open ? "" : "not open yet",
              rest?.open && now === total ? "Read" : null,
              <Art className="lamp" viewBox="-56 -62 112 100" inner={lamp(false, now === total)} />,
            )}
        <div className="guide" style={{ left: `${xOf(now) / 4.6 + (now % 2 ? -46 : 22)}%`, top: yOf(now) - 6 }}>
          <Flame />
        </div>
      </div>
      {practice.done.length > 0 ? (
        <button
          type="button"
          className="link again"
          onClick={() => update(() => ({ done: [], redo: null, passed: false }))}
        >
          Start over
        </button>
      ) : null}
      <div className={`toast ${toast ? "up" : ""}`} role="status">
        {toast}
      </div>
    </main>
  );
}
