import "server-only";
import { ENGLISH_BANK } from "@/content/play/spoken-english-bank";
import { UPI_BANK } from "@/content/play/upi-safety-bank";
import type { BankQuestion } from "./types";

/** Every course's final test. The key is stored with each attempt. */
export const TEST_BANKS: Record<string, BankQuestion[]> = {
  "upi-safety": UPI_BANK,
  "spoken-english": ENGLISH_BANK,
};
