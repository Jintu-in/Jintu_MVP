"use server";

import { z } from "zod";
import { claimCertificate, startTest, submitTest, TestRefusal } from "@/lib/play/course-test";
import { TEST_BANKS } from "@/lib/play/courses";
import { supabaseTestStore, TestNotOpen } from "@/lib/play/test-store";
import type { BankQuestion } from "@/lib/play/types";
import { actionClient, UserFacingError } from "@/lib/safe-action";
import { getViewer } from "@/lib/session";

/**
 * Starting a final test, having it marked, and claiming the certificate.
 *
 * The browser says which options were tapped and nothing else. Which
 * questions, what is right, the score and the pass are all decided here.
 */
const course = z.string().max(80);

async function guarded<T>(slug: string, run: (userId: string, bank: BankQuestion[]) => Promise<T>) {
  const bank = Object.hasOwn(TEST_BANKS, slug) ? TEST_BANKS[slug] : undefined;
  if (!bank) throw new UserFacingError("There is no test for that course.");
  const viewer = await getViewer();
  // hasProfile, not just a session: a profile is what records being 18.
  if (!viewer?.hasProfile) throw new UserFacingError("Sign in to take the test.");
  try {
    return await run(viewer.id, bank);
  } catch (error) {
    if (error instanceof TestRefusal) throw new UserFacingError(error.message);
    if (error instanceof TestNotOpen) {
      console.error("[course-test]", error.message);
      throw new UserFacingError("The final test opens soon. Your lamps are saved.");
    }
    throw error;
  }
}

export const startCourseTest = actionClient
  .inputSchema(z.object({ course }))
  .action(({ parsedInput: p }) =>
    guarded(p.course, (userId, bank) => startTest(supabaseTestStore(), bank, userId, p.course)),
  );

export const submitCourseTest = actionClient
  .inputSchema(
    z.object({
      course,
      attemptId: z.string().uuid(),
      answers: z.array(z.number().int().min(0).max(9)).max(50),
    }),
  )
  .action(({ parsedInput: p }) =>
    guarded(p.course, (userId, bank) =>
      submitTest(supabaseTestStore(), bank, userId, p.course, p.attemptId, p.answers),
    ),
  );

export const claimCourseCertificate = actionClient
  .inputSchema(z.object({ course, name: z.string().max(200) }))
  .action(({ parsedInput: p }) =>
    guarded(p.course, async (userId) => {
      const { code } = await claimCertificate(supabaseTestStore(), userId, p.course, p.name);
      return { code };
    }),
  );
