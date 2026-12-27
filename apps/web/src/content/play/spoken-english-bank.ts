import "server-only";
import type { BankQuestion } from "@/lib/play/types";

/**
 * The final test for "Introduce yourself in English". Server only, with the
 * same rules about ids as upi-safety-bank.ts. It tests knowing what to say;
 * the test cannot hear anyone speak and the certificate does not claim it did.
 */
export const ENGLISH_BANK: BankQuestion[] = [
  { id: "eng-1a", lesson: 0, question: "Someone says “Hi, I’m Ravi.” You say…", options: ["Yes, you are Ravi.", "Hi Ravi, I’m Asha.", "Myself is fine."], answer: 1 },
  { id: "eng-1b", lesson: 0, question: "Which part should be slowest?", options: ["Hello", "My name is", "Your name"], answer: 2 },
  { id: "eng-1c", lesson: 0, question: "After they say their name, you say…", options: ["Nice to meet you.", "You are welcome.", "Good night."], answer: 0 },
  { id: "eng-2a", lesson: 1, question: "You grew up in Patna. Your home is now Pune. Where do you live?", options: ["I live in Pune.", "I leave in Pune.", "I live in Patna."], answer: 0 },
  { id: "eng-2b", lesson: 1, question: "“Leave” means…", options: ["To stay", "To go away", "A house"], answer: 1 },
  { id: "eng-2c", lesson: 1, question: "Fill the gap: I live ___ Pune.", options: ["at", "on", "in"], answer: 2 },
  { id: "eng-3a", lesson: 2, question: "Fix this: “I am teacher.”", options: ["I am a teacher.", "I am an teacher.", "I teacher."], answer: 0 },
  { id: "eng-3b", lesson: 2, question: "Which is right?", options: ["an driver", "an accountant", "a engineer"], answer: 1 },
  { id: "eng-3c", lesson: 2, question: "You are retired. You say…", options: ["I am a retired.", "I am retire.", "I am retired."], answer: 2 },
  { id: "eng-4a", lesson: 3, question: "They spoke too fast. You say…", options: ["Yes, thank you.", "Could you please say that again slowly?", "My English is weak."], answer: 1 },
  { id: "eng-4b", lesson: 3, question: "You heard “Tuesday at ten”. To be sure, you say…", options: ["Tuesday at ten?", "Goodbye.", "Nice to meet you."], answer: 0 },
  { id: "eng-4c", lesson: 3, question: "“Sorry?” with your voice going up means…", options: ["I am sad", "Go away", "Please say it again"], answer: 2 },
  { id: "eng-5a", lesson: 4, question: "How do you end your introduction?", options: ["And you?", "That is all.", "Sorry for my English."], answer: 0 },
  { id: "eng-5b", lesson: 4, question: "You said “I am teacher” by mistake. You…", options: ["Say sorry for your English", "Keep talking", "Start again from hello"], answer: 1 },
  { id: "eng-5c", lesson: 4, question: "“What do you do?” asks about…", options: ["Your home", "Your name", "Your work"], answer: 2 },
];
