import type { PlayCourse } from "@/lib/play/types";
import { FIRST_LESSONS } from "./first-lessons";
import { spokenEnglish } from "./spoken-english";
import { upiSafety } from "./upi-safety";

/**
 * Every course that is played rather than read, in the order shown. To add
 * one: a content file beside these, then a test bank and a line in
 * lib/play/courses.ts if it should earn a certificate. The path, games, test and certificate are shared.
 */
export const PLAY_COURSES: PlayCourse[] = [upiSafety, spokenEnglish, ...FIRST_LESSONS];

export const findPlayCourse = (slug: string) => PLAY_COURSES.find((c) => c.slug === slug) ?? null;
