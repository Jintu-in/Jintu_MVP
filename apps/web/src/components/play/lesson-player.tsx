"use client";

import type { Route } from "next";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { finishLesson, isOpen, usePractice } from "@/lib/play/local-state";
import { hush, play } from "@/lib/play/sound";
import type { Activity, Lesson } from "@/lib/play/types";
import { Choose, Film, Order, Say, Sort, Spot } from "./activities";
import { lamp } from "./art";
import { Art, Flame } from "./art-svg";
import { Confetti } from "./confetti";
import { Locked } from "./locked";
import { PlayerFrame } from "./player-frame";

const PRAISE = ["Yes!", "Nice!", "Got it!"];

/**
 * One lesson: a story, then games. A game answered wrongly goes to the back
 * of the queue, so a lesson ends only when every one has been answered right.
 */
export function LessonPlayer({
  course,
  index,
  lesson,
  total,
}: {
  course: string;
  index: number;
  lesson: Lesson;
  total: number;
}) {
  const home = `/play/${course}` as Route;
  const { practice, ready, update } = usePractice(course);
  const [queue, setQueue] = useState(() => lesson.activities.map((_, i) => i));
  /** Counts screens, so a repeated game starts fresh. */
  const [turn, setTurn] = useState(0);
  const [right, setRight] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [marked, setMarked] = useState<boolean | null>(null);
  const [watched, setWatched] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const action = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const quiet = () => document.hidden && hush();
    document.addEventListener("visibilitychange", quiet);
    return () => {
      document.removeEventListener("visibilitychange", quiet);
      hush();
    };
  }, []);
  useEffect(() => {
    if (turn > 0) heading.current?.focus();
  }, [turn]);
  useEffect(() => {
    if (marked !== null || watched) action.current?.focus({ preventScroll: true });
  }, [marked, watched]);

  const onFilmDone = useCallback(() => setWatched(true), []);
  const onSorted = useCallback(() => setMarked(true), []);

  if (ready && !isOpen(practice, index)) {
    return <Locked title="Finish the lesson before this one" href={home} />;
  }

  const current = queue[0];
  if (current === undefined) {
    return (
      <PlayerFrame
        closeHref={home}
        progress={1}
        foot={
          <Link href={home} className="btn">
            Continue
          </Link>
        }
      >
        <Confetti />
        <div className="end">
          <Flame mood="happy" />
          <h2 ref={heading} tabIndex={-1}>
            Lamp lit!
          </h2>
          <Art viewBox="-56 -62 112 100" inner={lamp(true)} className="won" />
          <p className="big">
            {total > 1 ? `${practice.done.length} of ${total}` : "You finished the first lesson"}
          </p>
          {lesson.more.length > 0 ? (
          <div className="more">
            <h3>Go deeper</h3>
            <ul>
              {lesson.more.map((m) => (
                <li key={m.url}>
                  <a href={m.url} target="_blank" rel="noopener noreferrer">
                    {m.title} <span>({m.source})</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          ) : null}
        </div>
      </PlayerFrame>
    );
  }

  const activity = lesson.activities[current]!;
  const next = () => {
    hush();
    const passed = activity.kind === "film" || activity.kind === "say" || marked === true;
    const rest = passed ? queue.slice(1) : [...queue.slice(1), current];
    if (passed) setRight(right + 1);
    if (rest.length === 0) {
      update((p) => finishLesson(p, index));
      play("light");
    }
    setQueue(rest);
    setTurn(turn + 1);
    setAnswer(null);
    setMarked(null);
    setWatched(false);
  };
  const check = () => {
    if (answer === null) return;
    play(answer ? "right" : "wrong");
    setMarked(answer);
  };

  return (
    <PlayerFrame
      closeHref={home}
      progress={right / lesson.activities.length}
      tone={marked === null ? null : marked ? "good" : "bad"}
      foot={
        marked !== null && activity.kind !== "film" ? (
          <>
            <div className="fb">
              <Flame mood={marked ? "happy" : "sad"} />
              <span>
                <b>{marked ? PRAISE[right % PRAISE.length] : "Not quite"}</b>
                {activity.why}
              </span>
            </div>
            <button ref={action} type="button" className="btn" onClick={next}>
              Continue
            </button>
          </>
        ) : activity.kind === "film" ? (
          <button
            ref={action}
            type="button"
            className="btn"
            disabled={!watched && !practice.done.includes(index)}
            onClick={next}
          >
            {watched ? "Continue" : practice.done.includes(index) ? "Skip" : "Watch first"}
          </button>
        ) : activity.kind === "say" ? (
          <button
            type="button"
            className="btn"
            onClick={() => {
              play("right");
              setMarked(true);
            }}
          >
            I said it
          </button>
        ) : activity.kind === "sort" ? null : (
          <button type="button" className="btn" disabled={answer === null} onClick={check}>
            Check
          </button>
        )
      }
    >
      <h1 className="q" ref={heading} tabIndex={-1}>
        {activity.kind === "film" ? lesson.name : activity.question}
      </h1>
      <Body
        key={turn}
        activity={activity}
        marked={marked !== null}
        onReady={setAnswer}
        onFilmDone={onFilmDone}
        onSorted={onSorted}
      />
    </PlayerFrame>
  );
}

function Body({
  activity,
  marked,
  onReady,
  onFilmDone,
  onSorted,
}: {
  activity: Activity;
  marked: boolean;
  onReady: (correct: boolean | null) => void;
  onFilmDone: () => void;
  onSorted: () => void;
}) {
  const report = { marked, onReady, onDone: onSorted };
  switch (activity.kind) {
    case "film":
      return <Film activity={activity} onDone={onFilmDone} />;
    case "sort":
      return <Sort activity={activity} onDone={onSorted} />;
    case "say":
      return <Say activity={activity} />;
    case "spot":
      return <Spot activity={activity} {...report} />;
    case "order":
      return <Order activity={activity} {...report} />;
    default:
      return <Choose activity={activity} {...report} />;
  }
}
