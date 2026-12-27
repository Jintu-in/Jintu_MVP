import { beforeEach, describe, expect, test } from "vitest";
import { PLAY_COURSES } from "@/content/play";
import {
  claimCertificate,
  cleanName,
  OPEN_FOR_MS,
  startTest,
  submitTest,
  TestRefusal,
  TRIES_PER_DAY,
  type Attempt,
  type Certificate,
  type TestStore,
} from "./course-test";
import { TEST_BANKS } from "./courses";
import { asShown, dealTest, markTest, PASS_MARK } from "./test-engine";
import type { DealtQuestion } from "./types";

const BANK = TEST_BANKS["upi-safety"]!;
const COURSE = "upi-safety";
const NOW = new Date("2026-12-28T10:00:00Z");
const later = (ms: number) => new Date(NOW.getTime() + ms);

/** The rules of the real tables, without a database. */
function memoryStore(clock: () => Date) {
  const attempts: (Attempt & { userId: string; course: string })[] = [];
  const certificates: (Certificate & { userId: string })[] = [];
  const store: TestStore = {
    attemptsSince: async (u, c, since) =>
      attempts.filter((a) => a.userId === u && a.course === c && a.startedAt >= since).reverse(),
    createAttempt: async (userId, course, questions) => {
      const id = `attempt-${attempts.length + 1}`;
      attempts.push({
        id, userId, course, questions, startedAt: clock(), submittedAt: null, score: null, outOf: questions.length, passed: null,
      });
      return id;
    },
    findAttempt: async (u, c, id) => attempts.find((a) => a.id === id && a.userId === u && a.course === c) ?? null,
    recordResult: async (u, id, r) => {
      const a = attempts.find((x) => x.id === id && x.userId === u && !x.submittedAt);
      if (!a) return false;
      Object.assign(a, { submittedAt: clock(), score: r.score, passed: r.passed });
      return true;
    },
    passedAttempt: async (u, c) => attempts.find((a) => a.userId === u && a.course === c && a.passed) ?? null,
    certificateFor: async (u, c) => certificates.find((x) => x.userId === u && x.course === c) ?? null,
    issueCertificate: async (userId, course, a, name) => {
      if (certificates.some((x) => x.userId === userId && x.course === course)) return;
      certificates.push({ userId, course, code: `code${certificates.length}`, name, score: a.score!, outOf: a.outOf, issuedAt: clock() });
    },
  };
  return { store, attempts, certificates };
}

/** Taps that get exactly `right` questions right. */
const answersFor = (dealt: DealtQuestion[], right: number) =>
  dealt.map(({ id, order }, n) => {
    const at = order.indexOf(BANK.find((q) => q.id === id)!.answer);
    return n < right ? at : (at + 1) % order.length;
  });

describe("every test bank", () => {
  const tested = PLAY_COURSES.filter((c) => c.certificateTitle);
  test("a course offers a certificate exactly when it has a bank", () => {
    expect(tested.map((c) => c.slug).sort()).toEqual(Object.keys(TEST_BANKS).sort());
  });
  test.each(tested.map((c) => [c.slug, c] as const))("%s: three sound questions for each lesson", (slug, course) => {
    const bank = TEST_BANKS[slug]!;
    expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
    course.lessons.forEach((_, i) => expect(bank.filter((q) => q.lesson === i)).toHaveLength(3));
    for (const q of bank) {
      expect(q.options[q.answer], q.id).toBeTruthy();
      expect(new Set(q.options).size, q.id).toBe(q.options.length);
      expect(q.lesson).toBeLessThan(course.lessons.length);
    }
  });
});

describe("dealing and marking", () => {
  test("ten questions, two from each lesson, none twice", () => {
    for (let i = 0; i < 50; i++) {
      const dealt = dealTest(BANK);
      expect(new Set(dealt.map((d) => d.id)).size).toBe(10);
      const lessons = dealt.map((d) => BANK.find((q) => q.id === d.id)!.lesson).sort();
      expect(lessons).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
    }
  });
  test("what the browser is given holds no answer, id or lesson", () => {
    for (const q of asShown(BANK, dealTest(BANK))) expect(Object.keys(q).sort()).toEqual(["options", "question"]);
  });
  test("eight passes and seven does not", () => {
    const dealt = dealTest(BANK);
    expect(markTest(BANK, dealt, answersFor(dealt, PASS_MARK))).toMatchObject({ score: 8, passed: true, weakestLesson: null });
    expect(markTest(BANK, dealt, answersFor(dealt, 7))).toMatchObject({ score: 7, passed: false });
  });
  test("a fail names the lesson missed most", () => {
    const dealt = dealTest(BANK);
    const answers = answersFor(dealt, 10);
    dealt.forEach(({ id, order }, n) => {
      const q = BANK.find((b) => b.id === id)!;
      if (q.lesson === 3) answers[n] = (answers[n]! + 1) % order.length;
    });
    const one = dealt.findIndex((d) => d.id.startsWith("upi-1"));
    answers[one] = (answers[one]! + 1) % dealt[one]!.order.length;
    expect(markTest(BANK, dealt, answers)).toMatchObject({ score: 7, weakestLesson: 3 });
  });
});

describe("sitting the test", () => {
  let now: Date;
  let m: ReturnType<typeof memoryStore>;
  beforeEach(() => {
    now = NOW;
    m = memoryStore(() => now);
  });
  const begin = async (user = "asha") => {
    const s = await startTest(m.store, BANK, user, COURSE, now);
    if (s.passed) throw new Error("already passed");
    return s;
  };
  const finish = async (right: number, user = "asha") => {
    const s = await begin(user);
    const dealt = m.attempts.find((a) => a.id === s.attemptId)!.questions;
    return submitTest(m.store, BANK, user, COURSE, s.attemptId, answersFor(dealt, right), now);
  };

  test("reloading the page does not deal new questions", async () => {
    const first = await begin();
    expect(await begin()).toEqual(first);
    expect(m.attempts).toHaveLength(1);
  });
  test("five tries a day, then a new day", async () => {
    for (let i = 0; i < TRIES_PER_DAY; i++) await finish(3);
    await expect(begin()).rejects.toThrow(TestRefusal);
    now = later(25 * 60 * 60 * 1000);
    await expect(begin()).resolves.toMatchObject({ passed: false });
  });
  test("an attempt is marked once, in time, in full, and only for its owner", async () => {
    const s = await begin();
    const go = (user: string, answers: number[], at = now) =>
      submitTest(m.store, BANK, user, COURSE, s.attemptId, answers, at);
    const all = Array<number>(10).fill(0);
    await expect(go("ravi", all)).rejects.toThrow(TestRefusal);
    await expect(go("asha", all.slice(1))).rejects.toThrow(TestRefusal);
    await expect(go("asha", all, later(OPEN_FOR_MS))).rejects.toThrow(TestRefusal);
    await go("asha", all);
    await expect(go("asha", all)).rejects.toThrow(TestRefusal);
  });
  test("no certificate without a pass", async () => {
    await expect(claimCertificate(m.store, "asha", COURSE, "Asha Rao")).rejects.toThrow(TestRefusal);
    await finish(7);
    await expect(claimCertificate(m.store, "asha", COURSE, "Asha Rao")).rejects.toThrow(TestRefusal);
    expect(m.certificates).toHaveLength(0);
  });
  test("a pass earns one certificate, and the name on it stays", async () => {
    await finish(9);
    const first = await claimCertificate(m.store, "asha", COURSE, "  Asha   Rao ");
    expect(first).toMatchObject({ name: "Asha Rao", score: 9, outOf: 10 });
    expect(await claimCertificate(m.store, "asha", COURSE, "Somebody Else")).toEqual(first);
    expect(await startTest(m.store, BANK, "asha", COURSE, now)).toEqual({ passed: true });
    await expect(claimCertificate(m.store, "ravi", COURSE, "Ravi")).rejects.toThrow(TestRefusal);
  });
});

test("names: any script, nothing that is not a name", () => {
  for (const ok of ["Asha", "आशा राव", "S. K. Pillai", "D’Souza", "Mary-Ann", "ക്രിസ്റ്റഫർ"]) expect(cleanName(ok)).toBe(ok);
  for (const bad of ["", "A", "x".repeat(61), "www.example.com/x", "<b>Asha</b>", "Asha 100%"]) {
    expect(() => cleanName(bad), bad).toThrow(TestRefusal);
  }
});
