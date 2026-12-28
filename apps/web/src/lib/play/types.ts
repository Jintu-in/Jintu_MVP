/** The shapes a playable course is made of. */

/** One moment of a story: the words, and the picture as markup from art.ts. */
export type Beat = [caption: string, scene: string];

export type Activity =
  | { kind: "film"; room: string; beats: Beat[] }
  /** Swipe or tap each card to a side: 0 is left, 1 is right. */
  | { kind: "sort"; question: string; left: string; right: string; cards: [string, number][]; why: string }
  /** Hear a caller, then choose. `say` is our own script, never someone else's text.
   *  `calm`: an ordinary voice, not the low one a trickster gets. */
  | { kind: "hear"; question: string; say: string; calm?: boolean; options: string[]; answer: number; why: string }
  | { kind: "pick"; question: string; options: string[]; answer: number; why: string }
  /** Hear a sentence, then say it aloud. Nothing is recorded or judged. */
  | { kind: "say"; question: string; say: string; why: string }
  | { kind: "spot"; question: string; rows: [string, string][]; answer: number; why: string }
  /** `lastOnly`: the earlier steps may come in any order, but the last must be last. */
  | { kind: "order"; question: string; steps: string[]; lastOnly?: boolean; why: string };

export type Lesson = {
  name: string;
  activities: Activity[];
  /** Checked links to the people who know more. Optional reading, never a gate. */
  more: { title: string; source: string; url: string }[];
};

export type PlayCourse = {
  slug: string;
  title: string;
  /** What the certificate says was passed. Left out when there is no test. */
  certificateTitle?: string;
  description: string;
  /** The length of the roadmap this opens, when only its first lesson is played. */
  roadmapDays?: number;
  lessons: Lesson[];
};

export type BankQuestion = {
  id: string;
  /** Index of the lesson it tests. */
  lesson: number;
  question: string;
  options: string[];
  answer: number;
};

/** One question as it was dealt: which one, and the order its options were shown in. */
export type DealtQuestion = { id: string; order: number[] };

/** What the browser is given. No answer in it, by construction. */
export type TestQuestion = { question: string; options: string[] };

export type TestResult = {
  score: number;
  outOf: number;
  passed: boolean;
  /** The lesson to play again, when the test was not passed. */
  weakestLesson: number | null;
};
