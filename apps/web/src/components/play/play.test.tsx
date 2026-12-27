import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { PLAY_COURSES } from "@/content/play";
import { finishLesson, isOpen, parsePractice } from "@/lib/play/local-state";
import type { Lesson } from "@/lib/play/types";
import { CoursePath } from "./course-path";
import { LessonPlayer } from "./lesson-player";
import { TestPlayer } from "./test-player";

const KEY = "jintu:play:demo";
const saved = () => JSON.parse(localStorage.getItem(KEY) ?? "null");

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("every playable lesson", () => {
  const all = PLAY_COURSES.flatMap((c) => c.lessons.map((l, i) => [`${c.slug} ${i + 1}`, l] as const));
  test.each(all)("%s opens with a story and has answers that exist", (_, lesson) => {
    expect(lesson.activities[0]!.kind).toBe("film");
    for (const a of lesson.activities) {
      if (a.kind === "pick" || a.kind === "hear") {
        expect(a.options[a.answer], a.question).toBeTruthy();
        expect(new Set(a.options).size, a.question).toBe(a.options.length);
      }
      if (a.kind === "spot") expect(a.rows[a.answer], a.question).toBeTruthy();
      if (a.kind === "sort") {
        // Both sides used, or the game is one button pressed four times.
        expect(new Set(a.cards.map((c) => c[1])), a.question).toEqual(new Set([0, 1]));
      }
      if (a.kind === "order") expect(new Set(a.steps).size, a.question).toBe(a.steps.length);
      if (a.kind === "film") {
        for (const [words, scene] of a.beats) {
          expect(words.length).toBeGreaterThan(0);
          expect(a.room + scene).not.toMatch(/undefined|NaN|\[object|=>/);
          const parsed = new DOMParser().parseFromString(
            `<svg xmlns="http://www.w3.org/2000/svg">${a.room}${scene}</svg>`,
            "image/svg+xml",
          );
          expect(parsed.querySelector("parsererror"), words).toBeNull();
        }
      }
    }
  });
});

const lesson: Lesson = {
  name: "Two games",
  more: [],
  activities: [
    { kind: "pick", question: "First?", options: ["right one", "wrong one"], answer: 0, why: "Because." },
    { kind: "pick", question: "Second?", options: ["good", "poor"], answer: 0, why: "So." },
  ],
};

test("a wrong answer comes back, and the lamp lights only when all are right", async () => {
  const user = userEvent.setup();
  render(<LessonPlayer course="demo" index={0} lesson={lesson} total={2} />);
  const answer = async (name: string) => {
    await user.click(screen.getByRole("button", { name }));
    await user.click(screen.getByRole("button", { name: "Check" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
  };
  await answer("wrong one");
  await answer("good");
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("First?");
  expect(saved()).toBeNull();
  await answer("right one");
  expect(screen.getByText("Lamp lit!")).toBeInTheDocument();
  expect(saved()).toMatchObject({ done: [0] });
});

test("a lesson out of order stays shut", () => {
  render(<LessonPlayer course="demo" index={1} lesson={lesson} total={2} />);
  expect(screen.getByRole("heading")).toHaveTextContent("Finish the lesson before this one");
});

test("the story moves on by itself on a device with no voice", async () => {
  vi.useFakeTimers();
  const film: Lesson = { ...lesson, activities: [{ kind: "film", room: "", beats: [["One.", ""], ["Two.", ""]] }] };
  render(<LessonPlayer course="demo" index={0} lesson={film} total={2} />);
  expect(screen.getByRole("button", { name: "Watch first" })).toBeDisabled();
  act(() => screen.getByRole("button", { name: "Play the story" }).click());
  for (let i = 0; i < 2; i++) await act(() => vi.advanceTimersByTimeAsync(6000));
  expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled();
});

describe("the path", () => {
  const path = <CoursePath course="demo" title="Demo" lessons={["A", "B"]} hasTest rest={null} />;
  test("the test is locked until every lamp is lit", () => {
    const { unmount } = render(path);
    expect(screen.getByRole("button", { name: "Final test locked" })).toBeInTheDocument();
    unmount();
    localStorage.setItem(KEY, JSON.stringify({ done: [0, 1] }));
    render(path);
    expect(screen.getByRole("link", { name: "Final test Start" })).toHaveAttribute("href", "/play/demo/test");
  });
  test("and locked again after a fail, until the weak lesson is replayed", () => {
    localStorage.setItem(KEY, JSON.stringify({ done: [0, 1], redo: 1 }));
    render(path);
    expect(screen.getByRole("button", { name: "Final test locked" })).toBeInTheDocument();
  });
  test("a course with no question bank never mentions a test or certificate", () => {
    render(<CoursePath course="demo" title="Demo" lessons={["A"]} hasTest={false} rest={{ days: 19, open: false }} />);
    expect(screen.queryByText(/test|certificate/i)).toBeNull();
    expect(screen.getByText("19 more days")).toBeInTheDocument();
  });
});

describe("the final test", () => {
  const questions = [
    { question: "Q1", options: ["a", "b"] },
    { question: "Q2", options: ["c", "d"] },
  ];
  const sit = async (result: unknown) => {
    localStorage.setItem(KEY, JSON.stringify({ done: [0, 1] }));
    const user = userEvent.setup();
    const start = vi.fn().mockResolvedValue({ data: { passed: false, attemptId: "x", questions, toPass: 8 } });
    const submit = vi.fn().mockResolvedValue(result);
    render(
      <TestPlayer course="demo" lessons={["A", "B"]} questionCount={2} toPass={8} start={start as never} submit={submit as never} />,
    );
    await user.click(screen.getByRole("button", { name: "Begin" }));
    await user.click(await screen.findByRole("button", { name: "b" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "c" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    return { user, submit };
  };
  test("sends the taps, and a pass opens the certificate", async () => {
    const { submit } = await sit({ data: { score: 9, outOf: 10, passed: true, weakestLesson: null } });
    expect(submit).toHaveBeenCalledWith({ course: "demo", attemptId: "x", answers: [1, 0] });
    expect(await screen.findByText("You passed!")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get my certificate" })).toHaveAttribute("href", "/play/demo/certificate");
  });
  test("a fail sends them back to the weakest lesson, with no certificate", async () => {
    await sit({ data: { score: 5, outOf: 10, passed: false, weakestLesson: 1 } });
    expect(await screen.findByText("Not yet. You need 8.")).toBeInTheDocument();
    expect(screen.queryByText("Get my certificate")).toBeNull();
    expect(screen.getByRole("link", { name: "Play it again" })).toHaveAttribute("href", "/play/demo/2");
    expect(saved()).toMatchObject({ passed: false, redo: 1 });
  });
  test("a dropped connection keeps the answers and offers to send them again", async () => {
    const { user, submit } = await sit(undefined);
    await user.click(await screen.findByRole("button", { name: "Try again" }));
    expect(submit).toHaveBeenCalledTimes(2);
  });
});

test("saved practice that is damaged is treated as none", () => {
  for (const raw of ["{", "null", '{"done":"x"}', "3"]) expect(parsePractice(raw).done).toEqual([]);
  const p = finishLesson({ done: [], redo: 0, passed: false }, 0);
  expect(p).toMatchObject({ done: [0], redo: null });
  expect([isOpen(p, 1), isOpen(p, 2)]).toEqual([true, false]);
});
