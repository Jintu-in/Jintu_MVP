import { asShown, dealTest, markTest, PASS_MARK } from "./test-engine";
import type { BankQuestion, DealtQuestion, TestQuestion, TestResult } from "./types";

/**
 * The rules of a final test: how often, for how long, and what a pass earns.
 * Storage is passed in, so every rule here runs in a unit test without a
 * database. test-store.ts is the real storage.
 */
export const TRIES_PER_DAY = 5;
export const OPEN_FOR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type Attempt = {
  id: string;
  questions: DealtQuestion[];
  startedAt: Date;
  submittedAt: Date | null;
  score: number | null;
  outOf: number;
  passed: boolean | null;
};

export type Certificate = {
  code: string;
  course: string;
  name: string;
  score: number;
  outOf: number;
  issuedAt: Date;
};

export interface TestStore {
  /** Everything this person started on this course since `since`, newest first. */
  attemptsSince(userId: string, course: string, since: Date): Promise<Attempt[]>;
  createAttempt(userId: string, course: string, questions: DealtQuestion[]): Promise<string>;
  findAttempt(userId: string, course: string, id: string): Promise<Attempt | null>;
  /** Must write only if the attempt is still unmarked. False when it was not. */
  recordResult(userId: string, id: string, result: TestResult): Promise<boolean>;
  passedAttempt(userId: string, course: string): Promise<Attempt | null>;
  certificateFor(userId: string, course: string): Promise<Certificate | null>;
  /** Must keep an existing certificate for the same person and course. */
  issueCertificate(userId: string, course: string, attempt: Attempt, name: string): Promise<void>;
}

/** A refusal that is meant for the person, as opposed to a fault of ours. */
export class TestRefusal extends Error {}

export type StartedTest =
  | { passed: true }
  | { passed: false; attemptId: string; questions: TestQuestion[]; toPass: number };

export async function startTest(
  store: TestStore,
  bank: BankQuestion[],
  userId: string,
  course: string,
  now = new Date(),
): Promise<StartedTest> {
  if (await store.passedAttempt(userId, course)) return { passed: true };

  const recent = await store.attemptsSince(userId, course, new Date(now.getTime() - DAY_MS));

  // Closing the page and coming back gives the same questions. Otherwise a
  // reload would be a free way to look through the whole bank.
  const open = recent.find(
    (a) => !a.submittedAt && now.getTime() - a.startedAt.getTime() < OPEN_FOR_MS,
  );
  if (open) {
    return { passed: false, attemptId: open.id, questions: asShown(bank, open.questions), toPass: PASS_MARK };
  }

  if (recent.length >= TRIES_PER_DAY) {
    throw new TestRefusal("That is five tries today. Play a lesson, then come back tomorrow.");
  }

  const dealt = dealTest(bank);
  const attemptId = await store.createAttempt(userId, course, dealt);
  return { passed: false, attemptId, questions: asShown(bank, dealt), toPass: PASS_MARK };
}

export async function submitTest(
  store: TestStore,
  bank: BankQuestion[],
  userId: string,
  course: string,
  attemptId: string,
  answers: number[],
  now = new Date(),
): Promise<TestResult> {
  const attempt = await store.findAttempt(userId, course, attemptId);
  if (!attempt) throw new TestRefusal("We could not find that test. Start it again.");
  if (attempt.submittedAt) throw new TestRefusal("That test is already marked. Start a new one.");
  if (now.getTime() - attempt.startedAt.getTime() >= OPEN_FOR_MS) {
    throw new TestRefusal("That test ran out of time. Start a new one.");
  }
  if (answers.length !== attempt.questions.length) {
    throw new TestRefusal("Answer every question first.");
  }

  const result = markTest(bank, attempt.questions, answers);
  if (!(await store.recordResult(userId, attempt.id, result))) {
    throw new TestRefusal("That test is already marked. Start a new one.");
  }
  return result;
}

/** Letters in any script, spaces, and the marks names really contain. */
const NAME = /^\p{L}(?:[\p{L}\p{M} .'’-]|\u200c|\u200d)*$/u;

export function cleanName(raw: string): string {
  const name = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 60) throw new TestRefusal("Type your full name.");
  if (!NAME.test(name)) throw new TestRefusal("Use only letters in your name.");
  return name;
}

export async function claimCertificate(
  store: TestStore,
  userId: string,
  course: string,
  rawName: string,
): Promise<Certificate> {
  const existing = await store.certificateFor(userId, course);
  if (existing) return existing;

  const name = cleanName(rawName);
  const attempt = await store.passedAttempt(userId, course);
  if (!attempt) throw new TestRefusal("Pass the final test first.");

  await store.issueCertificate(userId, course, attempt, name);
  const issued = await store.certificateFor(userId, course);
  if (!issued) throw new Error("certificate was not stored");
  return issued;
}

