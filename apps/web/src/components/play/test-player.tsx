"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import type { startCourseTest, submitCourseTest } from "@/actions/course-test";
import { usePractice } from "@/lib/play/local-state";
import { play } from "@/lib/play/sound";
import type { TestQuestion, TestResult } from "@/lib/play/types";
import { Flame } from "./art-svg";
import { Confetti } from "./confetti";
import { Locked } from "./locked";
import { PlayerFrame } from "./player-frame";

type Sitting = { attemptId: string; questions: TestQuestion[] };
const FAILED = "That did not reach us. Check your connection and try again.";

/**
 * The final test. This component never learns which answer is right: it
 * sends the taps and shows the score that comes back.
 */
export function TestPlayer({
  course,
  lessons,
  questionCount,
  toPass,
  start,
  submit,
}: {
  course: string;
  lessons: string[];
  questionCount: number;
  toPass: number;
  start: typeof startCourseTest;
  submit: typeof submitCourseTest;
}) {
  const home = `/play/${course}` as Route;
  const certificate = `/play/${course}/certificate` as Route;
  const { practice, ready, update } = usePractice(course);
  const [sitting, setSitting] = useState<Sitting | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [alreadyPassed, setAlreadyPassed] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, run] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);

  const at = answers.length;
  useEffect(() => {
    if (sitting) heading.current?.focus();
  }, [sitting, at, result]);

  if (alreadyPassed) {
    return <Locked title="You have already passed!" href={certificate} action="See my certificate" />;
  }

  if (result) {
    const again = result.weakestLesson;
    const round = 2 * Math.PI * 84;
    return (
      <PlayerFrame
        closeHref={home}
        progress={1}
        foot={
          result.passed ? (
            <Link href={certificate} className="btn">
              Get my certificate
            </Link>
          ) : (
            <Link href={`/play/${course}/${(again ?? 0) + 1}` as Route} className="btn">
              Play it again
            </Link>
          )
        }
      >
        {result.passed ? <Confetti /> : null}
        <div className="end">
          <svg className="dial" viewBox="0 0 210 210" role="img" aria-label={`${result.score} of ${result.outOf}`}>
            <circle cx="105" cy="105" r="84" fill="none" className="stroke-lagoon-50" strokeWidth="22" />
            <circle
              cx="105"
              cy="105"
              r="84"
              fill="none"
              className={result.passed ? "stroke-amber-500" : "stroke-coral-500"}
              strokeWidth="22"
              strokeDasharray={`${(round * result.score) / result.outOf} ${round}`}
              transform="rotate(-90 105 105)"
            />
            <text x="105" y="121" textAnchor="middle">
              {result.score}/{result.outOf}
            </text>
          </svg>
          <h1 className="q" ref={heading} tabIndex={-1}>
            {result.passed ? "You passed!" : `Not yet. You need ${toPass}.`}
          </h1>
          {!result.passed && again !== null ? (
            <p className="big">Play “{lessons[again]}” again. Then try new questions.</p>
          ) : null}
          <div className="asker">
            <Flame mood={result.passed ? "happy" : "sad"} />
          </div>
        </div>
      </PlayerFrame>
    );
  }

  if (!sitting) {
    if (ready && practice.redo !== null) {
      return <Locked title={`Play “${lessons[practice.redo] ?? ""}” again first`} href={home} />;
    }
    if (ready && lessons.some((_, i) => !practice.done.includes(i))) {
      return <Locked title="Light every lamp first" href={home} />;
    }
    const begin = () =>
      run(async () => {
        setProblem(null);
        play("tap");
        const answer = await start({ course }).catch(() => null);
        if (!answer?.data) return setProblem(answer?.serverError ?? FAILED);
        if (answer.data.passed) {
          update((p) => ({ ...p, passed: true, redo: null }));
          return setAlreadyPassed(true);
        }
        setSitting({ attemptId: answer.data.attemptId, questions: answer.data.questions });
      });
    return (
      <PlayerFrame
        closeHref={home}
        progress={0}
        foot={
          <button type="button" className="btn" disabled={busy || !ready} onClick={begin}>
            {busy ? "One moment" : "Begin"}
          </button>
        }
      >
        <div className="end">
          <Flame width={150} />
          <h1 className="q">Final test</h1>
          <p className="big">
            {questionCount} questions. {toPass} to pass.
          </p>
          <p className="big">No hints this time.</p>
          <Problem text={problem} />
        </div>
      </PlayerFrame>
    );
  }

  const question = sitting.questions[at];
  const send = (all: number[]) =>
    run(async () => {
      setProblem(null);
      const answer = await submit({ course, attemptId: sitting.attemptId, answers: all }).catch(() => null);
      if (!answer?.data) return setProblem(answer?.serverError ?? FAILED);
      const marked = answer.data;
      play(marked.passed ? "win" : "wrong");
      update((p) => ({ ...p, passed: marked.passed, redo: marked.weakestLesson }));
      setResult(marked);
    });

  if (!question) {
    return (
      <PlayerFrame
        closeHref={home}
        progress={1}
        foot={
          problem ? (
            <button type="button" className="btn" disabled={busy} onClick={() => send(answers)}>
              Try again
            </button>
          ) : null
        }
      >
        <div className="end">
          <Flame width={150} mood="talk" />
          <h1 className="q" ref={heading} tabIndex={-1}>
            {problem ? "Not sent yet" : "Marking…"}
          </h1>
          <Problem text={problem} />
        </div>
      </PlayerFrame>
    );
  }

  const next = () => {
    if (chosen === null) return;
    play("tap");
    const all = [...answers, chosen];
    setAnswers(all);
    setChosen(null);
    if (all.length === sitting.questions.length) send(all);
  };
  return (
    <PlayerFrame
      closeHref={home}
      progress={at / sitting.questions.length}
      foot={
        <button type="button" className="btn" disabled={chosen === null} onClick={next}>
          Next
        </button>
      }
    >
      <p className="count">
        {at + 1} of {sitting.questions.length}
      </p>
      <h1 className="q" ref={heading} tabIndex={-1}>
        {question.question}
      </h1>
      <div className="opts">
        {question.options.map((text, i) => (
          <button
            key={`${at}-${i}`}
            type="button"
            className={`opt ${i === chosen ? "sel" : ""}`}
            aria-pressed={i === chosen}
            onClick={() => {
              play("tap");
              setChosen(i);
            }}
          >
            {text}
          </button>
        ))}
      </div>
    </PlayerFrame>
  );
}

function Problem({ text }: { text: string | null }) {
  return text ? (
    <p className="problem" role="alert">
      {text}
    </p>
  ) : null;
}
