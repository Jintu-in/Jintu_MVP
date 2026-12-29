"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getPaymentsEnv, type PaymentsEnv } from "@/lib/env";
import { cancelPlus, confirmPlus, PlusRefusal, startPlus, type Gateway, type PlusStore } from "@/lib/plus/plus";
import { razorpay } from "@/lib/plus/razorpay";
import { PlusNotOpen, supabasePlusStore } from "@/lib/plus/store";
import { actionClient, UserFacingError } from "@/lib/safe-action";
import { getViewer, type Viewer } from "@/lib/session";

/**
 * Starting, confirming and cancelling Jintu Plus.
 *
 * The browser names a plan and nothing else. The price, who gets the
 * first-month offer and whether a payment is real are all decided here.
 */
async function guarded<T>(run: (viewer: Viewer, store: PlusStore, gateway: Gateway, env: PaymentsEnv) => Promise<T>) {
  const env = getPaymentsEnv();
  if (!env) throw new UserFacingError("Jintu Plus is not open yet.");
  const viewer = await getViewer();
  // hasProfile, not just a session: a profile is what records being 18.
  if (!viewer?.hasProfile) throw new UserFacingError("Sign in first.");
  try {
    return await run(viewer, supabasePlusStore(), razorpay(env), env);
  } catch (error) {
    if (error instanceof PlusRefusal) throw new UserFacingError(error.message);
    if (error instanceof PlusNotOpen) {
      console.error("[plus]", error.message);
      throw new UserFacingError("Jintu Plus is not open yet.");
    }
    throw error;
  }
}

export const startPlusCheckout = actionClient
  .inputSchema(z.object({ plan: z.enum(["monthly", "yearly"]) }))
  .action(({ parsedInput: p }) =>
    guarded(async (viewer, store, gateway, env) => ({
      ...(await startPlus(store, gateway, viewer.id, p.plan)),
      // The key id is public by design. The secret never leaves the server.
      keyId: env.keyId,
      email: viewer.email,
    })),
  );

export const confirmPlusCheckout = actionClient
  .inputSchema(
    z.object({
      subscriptionId: z.string().max(64),
      paymentId: z.string().max(64),
      signature: z.string().max(128),
    }),
  )
  .action(({ parsedInput: p }) =>
    guarded(async (viewer, store, gateway, env) => {
      const { until } = await confirmPlus(store, gateway, env.keySecret, viewer.id, p);
      revalidatePath("/pricing");
      return { active: until !== null };
    }),
  );

export const cancelPlusSubscription = actionClient.action(() =>
  guarded(async (viewer, store, gateway) => {
    await cancelPlus(store, gateway, viewer.id);
    revalidatePath("/pricing");
    return { cancelled: true };
  }),
);
