import "server-only";
import { getPaymentsEnv } from "@/lib/env";
import { endPlusNow, isNew, openRow, plusUntil } from "./plus";
import { razorpay } from "./razorpay";
import { PlusNotOpen, supabasePlusStore } from "./store";

/** What a screen needs to know about one person's Plus. */
export type PlusView = {
  /** Null when they do not have Plus. ISO, so it can cross to the browser. */
  until: string | null;
  /** It will not renew: they cancelled. */
  ending: boolean;
  /** No subscription is running, so one can be started. */
  canStart: boolean;
  /** Never paid before, so the first-month price is theirs. */
  isNew: boolean;
};

const VISITOR: PlusView = { until: null, ending: false, canStart: true, isNew: true };

/** Null means Plus is not on offer here, and nothing about it may be shown. */
export async function getPlusView(userId: string | null): Promise<PlusView | null> {
  if (!getPaymentsEnv()) return null;
  if (!userId) return VISITOR;
  try {
    const rows = await supabasePlusStore().list(userId);
    const open = openRow(rows);
    const canStart = !open || open.status === "created" || open.status === "halted";
    return {
      until: plusUntil(rows)?.toISOString() ?? null,
      ending: canStart || open.ending,
      canStart,
      isNew: isNew(rows),
    };
  } catch (error) {
    // An offer nobody can take up is worse than no offer.
    console.error("[plus]", error);
    return null;
  }
}

export async function endPlusBeforeDeletion(userId: string): Promise<void> {
  const env = getPaymentsEnv();
  try {
    await endPlusNow(supabasePlusStore(), env && razorpay(env), userId);
  } catch (error) {
    // No table means nobody has ever subscribed, so there is nothing to end.
    if (error instanceof PlusNotOpen) return;
    throw error;
  }
}
