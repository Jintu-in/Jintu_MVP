import "server-only";
import { createClient as createSupabaseClient, type PostgrestError } from "@supabase/supabase-js";
import { getServiceEnv } from "@/lib/env";
import type { PlusRow, PlusStatus, PlusStore } from "./plus";
import type { PlanKey } from "./prices";

/**
 * Subscriptions, in the table from migration 0040.
 *
 * Uses the service key, because no browser may write one. So every caller
 * must already have checked who the person is with getUser(), or checked
 * Razorpay's signature.
 */

/** The table or the key is not there yet, so Plus cannot open. */
export class PlusNotOpen extends Error {}

/** Payments are test-only for now; lib/env.ts refuses any other key. */
const MODE = "test";

function check(error: PostgrestError | null, doing: string) {
  if (!error) return;
  // 42P01 from Postgres, PGRST205 from the API's schema cache: no such table.
  if (error.code === "42P01" || error.code === "PGRST205") {
    throw new PlusNotOpen("migration 0040 has not been applied");
  }
  throw new Error(`${doing} failed: ${error.code} ${error.message}`);
}

const COLUMNS = "id, user_id, plan, first_month, status, paid_until, ending, created_at";
type Row = {
  id: string;
  user_id: string;
  plan: PlanKey;
  first_month: boolean;
  status: PlusStatus;
  paid_until: string | null;
  ending: boolean;
  created_at: string;
};
const toRow = (r: Row): PlusRow => ({
  id: r.id,
  userId: r.user_id,
  plan: r.plan,
  firstMonth: r.first_month,
  status: r.status,
  paidUntil: r.paid_until ? new Date(r.paid_until) : null,
  ending: r.ending,
  createdAt: new Date(r.created_at),
});

export function supabasePlusStore(): PlusStore {
  const env = getServiceEnv();
  if (!env) throw new PlusNotOpen("no service key configured");
  const db = createSupabaseClient(env.url, env.secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async list(userId) {
      const { data, error } = await db
        .from("plus_subscriptions")
        .select(COLUMNS)
        .eq("user_id", userId)
        .eq("mode", MODE)
        .order("created_at", { ascending: false });
      check(error, "reading subscriptions");
      return ((data ?? []) as Row[]).map(toRow);
    },
    async find(id) {
      const { data, error } = await db
        .from("plus_subscriptions")
        .select(COLUMNS)
        .eq("id", id)
        .eq("mode", MODE)
        .maybeSingle();
      check(error, "reading a subscription");
      return data ? toRow(data as Row) : null;
    },
    async add(row) {
      const { error } = await db.from("plus_subscriptions").insert({
        id: row.id,
        user_id: row.userId,
        mode: MODE,
        plan: row.plan,
        first_month: row.firstMonth,
        status: "created",
      });
      // plus_subscriptions_one_open: another tab got there first.
      if (error?.code === "23505") return false;
      check(error, "saving a subscription");
      return true;
    },
    async update(id, change) {
      const { error } = await db
        .from("plus_subscriptions")
        .update({
          ...(change.status && { status: change.status }),
          ...(change.paidUntil !== undefined && { paid_until: change.paidUntil?.toISOString() ?? null }),
          ...(change.ending !== undefined && { ending: change.ending }),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("mode", MODE);
      check(error, "updating a subscription");
    },
  };
}
