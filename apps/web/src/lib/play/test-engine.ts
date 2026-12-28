import type { BankQuestion, DealtQuestion, TestQuestion, TestResult } from "./types";

/**
 * Dealing and marking a final test. Pure functions with no storage, so the
 * rules can be tested without a database; lib/play/course-test.ts is what
 * keeps attempts.
 */
export const QUESTIONS_PER_LESSON = 2;
export const PASS_MARK = 8;

type Random = () => number;

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function dealTest(bank: BankQuestion[], random: Random = Math.random): DealtQuestion[] {
  const lessons = [...new Set(bank.map((q) => q.lesson))];
  const chosen = lessons.flatMap((lesson) =>
    shuffle(bank.filter((q) => q.lesson === lesson), random).slice(0, QUESTIONS_PER_LESSON),
  );
  return shuffle(chosen, random).map((q) => ({
    id: q.id,
    order: shuffle(q.options.map((_, i) => i), random),
  }));
}

function lookUp(bank: BankQuestion[], id: string): BankQuestion {
  const q = bank.find((b) => b.id === id);
  if (!q) throw new Error(`question ${id} is no longer in the bank`);
  return q;
}

export function asShown(bank: BankQuestion[], dealt: DealtQuestion[]): TestQuestion[] {
  return dealt.map(({ id, order }) => {
    const q = lookUp(bank, id);
    return { question: q.question, options: order.map((i) => q.options[i]!) };
  });
}

/** `answers[n]` is the position tapped on question n, in the order shown. */
export function markTest(bank: BankQuestion[], dealt: DealtQuestion[], answers: number[]): TestResult {
  const missed = new Map<number, number>();
  let score = 0;
  dealt.forEach(({ id, order }, n) => {
    const q = lookUp(bank, id);
    if (order[answers[n] ?? -1] === q.answer) score++;
    else missed.set(q.lesson, (missed.get(q.lesson) ?? 0) + 1);
  });
  const passed = score >= PASS_MARK;
  const worst = [...missed].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  return { score, outOf: dealt.length, passed, weakestLesson: passed || !worst ? null : worst[0] };
}
