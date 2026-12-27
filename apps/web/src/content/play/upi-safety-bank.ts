import "server-only";
import type { BankQuestion } from "@/lib/play/types";

/**
 * The final test's questions and answers. Server only: the browser receives
 * a question's words and its shuffled options, never which one is right.
 * Three per lesson; the test draws two of them, so a retry is a new test.
 *
 * An id is stored with every attempt. Never reuse one for a different
 * question, and never change `answer` without giving the question a new id.
 */
export const UPI_BANK: BankQuestion[] = [
  { id: "upi-1a", lesson: 0, question: "“You won ₹5,000! Scan and enter your PIN.” What is this?", options: ["A prize", "A payment from you", "A bank check"], answer: 1 },
  { id: "upi-1b", lesson: 0, question: "A shop owes you a refund. What do you enter?", options: ["Nothing", "My PIN", "PIN and OTP"], answer: 0 },
  { id: "upi-1c", lesson: 0, question: "When do you need your PIN?", options: ["To get money", "To send money", "To share my UPI ID"], answer: 1 },
  { id: "upi-2a", lesson: 1, question: "When do you read the name?", options: ["After the PIN", "Before the PIN", "Next day"], answer: 1 },
  { id: "upi-2b", lesson: 1, question: "New name at your usual stall. You…", options: ["Ask the owner", "Pay quickly", "Pay a little"], answer: 0 },
  { id: "upi-2c", lesson: 1, question: "What can a thief change at a stall?", options: ["My bank", "My PIN", "The code sticker"], answer: 2 },
  { id: "upi-3a", lesson: 2, question: "“Power cut tonight! Install this app.” You…", options: ["Install it", "Call the number on my bill", "Ask for the link by SMS"], answer: 1 },
  { id: "upi-3b", lesson: 2, question: "He wants only the OTP, not the PIN. Is it safe?", options: ["Yes", "No"], answer: 1 },
  { id: "upi-3c", lesson: 2, question: "The caller knows your name. So he is…", options: ["Maybe a stranger", "Surely the bank", "A friend"], answer: 0 },
  { id: "upi-4a", lesson: 3, question: "SMS says you got ₹3,000. First you…", options: ["Send it back", "Open my bank app", "Reply thanks"], answer: 1 },
  { id: "upi-4b", lesson: 3, question: "Real money came by mistake. Who returns it?", options: ["Me, to a new number", "Nobody", "My bank"], answer: 2 },
  { id: "upi-4c", lesson: 3, question: "The SMS shows your bank’s name. Proof?", options: ["No, I check the app", "Yes, always"], answer: 0 },
  { id: "upi-5a", lesson: 4, question: "You lost money. Which number first?", options: ["1930", "The thief", "A friend"], answer: 0 },
  { id: "upi-5b", lesson: 4, question: "Your mother lost ₹8,000 just now. First?", options: ["Ask how it happened", "Call 1930 and the bank", "Wait a day"], answer: 1 },
  { id: "upi-5c", lesson: 4, question: "Which should you delete?", options: ["The chat", "The screenshot", "Neither"], answer: 2 },
];
