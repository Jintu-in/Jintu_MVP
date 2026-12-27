"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * What a learner has practised, kept on this device only. It decides which
 * lamp is lit and nothing that matters: the test and the certificate are
 * decided on the server, whatever is written here.
 */
export type Practice = {
  /** Lessons finished, by index. */
  done: number[];
  /** The lesson to play again after a failed test, or null. */
  redo: number | null;
  passed: boolean;
};

const EMPTY: Practice = { done: [], redo: null, passed: false };
const keyFor = (course: string) => `jintu:play:${course}`;
const SOUND = "jintu:sound";

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: Practice }>();

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage switched off: play on, just without saving
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // as above
  }
  listeners.forEach((l) => l());
}

export function parsePractice(raw: string | null): Practice {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<Practice>;
    return {
      done: Array.isArray(v.done) ? v.done.filter((n) => Number.isInteger(n) && n >= 0) : [],
      redo: Number.isInteger(v.redo) ? (v.redo as number) : null,
      passed: v.passed === true,
    };
  } catch {
    return EMPTY;
  }
}

function readPractice(course: string): Practice {
  const key = keyFor(course);
  const raw = readRaw(key);
  const hit = cache.get(key);
  // The same object while nothing changed, or React would render for ever.
  if (hit && hit.raw === raw) return hit.value;
  const value = parsePractice(raw);
  cache.set(key, { raw, value });
  return value;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The practice so far, and whether it has been read from the device yet. */
export function usePractice(course: string) {
  const practice = useSyncExternalStore(
    subscribe,
    () => readPractice(course),
    () => EMPTY,
  );
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const update = useCallback(
    (change: (p: Practice) => Practice) =>
      write(keyFor(course), JSON.stringify(change(readPractice(course)))),
    [course],
  );
  return { practice, ready, update };
}

export const finishLesson = (p: Practice, lesson: number): Practice => ({
  ...p,
  done: p.done.includes(lesson) ? p.done : [...p.done, lesson].sort((a, b) => a - b),
  redo: p.redo === lesson ? null : p.redo,
});

/** Lessons open in order; one already finished always stays open. */
export const isOpen = (p: Practice, lesson: number) =>
  lesson === 0 || p.done.includes(lesson) || p.done.includes(lesson - 1);

export const soundIsOn = () => readRaw(SOUND) !== "off";
export const setSound = (on: boolean) => write(SOUND, on ? "on" : "off");
export const useSoundOn = () => useSyncExternalStore(subscribe, soundIsOn, () => true);
