import { createHmac, timingSafeEqual } from "node:crypto";
import { PLANS, PLUS, type PlanKey } from "./prices";

/**
 * The rules of a Jintu Plus subscription: who may start one, what they are
 * charged, how long it lasts and how it ends. Storage and Razorpay are passed
 * in, so every rule here runs in a unit test. store.ts and razorpay.ts are
 * the real ones.
 *
 * One idea holds it together: a browser and a webhook only ever tell us THAT
 * something changed. What it changed to is always fetched from Razorpay, so
 * events that arrive twice, late or out of order cannot do harm.
 */
export type PlusStatus =
  | "created" | "authenticated" | "active" | "pending" | "halted" | "paused"
  | "cancelled" | "completed" | "expired";

export type PlusRow = {
  id: string;
  userId: string;
  plan: PlanKey;
  firstMonth: boolean;
  status: PlusStatus;
  paidUntil: Date | null;
  ending: boolean;
  createdAt: Date;
};

/** The parts of Razorpay's subscription we read. Times are Unix seconds. */
export type RemoteSubscription = {
  id: string;
  status: PlusStatus;
  start_at?: number | null;
  current_end?: number | null;
  paid_count?: number;
};

export interface PlusStore {
  /** This person's subscriptions, newest first. */
  list(userId: string): Promise<PlusRow[]>;
  find(id: string): Promise<PlusRow | null>;
  /** False when the person already has an open one. */
  add(row: Pick<PlusRow, "id" | "userId" | "plan" | "firstMonth">): Promise<boolean>;
  update(id: string, change: Partial<Pick<PlusRow, "status" | "paidUntil" | "ending">>): Promise<void>;
}

export interface Gateway {
  planPrice(plan: PlanKey): Promise<{ paise: number; currency: string; period: string; interval: number }>;
  create(input: {
    plan: PlanKey;
    cycles: number;
    startAt: Date | null;
    upfrontPaise: number | null;
    payBy: Date;
  }): Promise<RemoteSubscription>;
  fetch(id: string): Promise<RemoteSubscription>;
  cancel(id: string, atCycleEnd: boolean): Promise<RemoteSubscription>;
}

/** A refusal meant for the person, as opposed to a fault of ours. */
export class PlusRefusal extends Error {}

const OPEN: PlusStatus[] = ["created", "authenticated", "active", "pending", "halted", "paused"];
const RUNNING: PlusStatus[] = ["authenticated", "active", "pending", "paused"];
const DAY_MS = 24 * 60 * 60 * 1000;
/** Renewals can take a day or two and are retried. Nobody loses Plus over it. */
const GRACE_MS = 3 * DAY_MS;
const PAY_WITHIN_MS = 30 * 60 * 1000;

export const openRow = (rows: PlusRow[]) => rows.find((r) => OPEN.includes(r.status)) ?? null;

/** Until when this person has Plus, or null if they do not have it now. */
export function plusUntil(rows: PlusRow[], now = new Date()): Date | null {
  const live = rows.filter((r) => {
    if (!r.paidUntil) return false;
    const grace = RUNNING.includes(r.status) && !r.ending ? GRACE_MS : 0;
    return r.paidUntil.getTime() + grace > now.getTime();
  });
  return live.reduce<Date | null>((far, r) => (!far || r.paidUntil! > far ? r.paidUntil : far), null);
}

/** The first-month price is for people who have never paid for Plus. */
export const isNew = (rows: PlusRow[]) => rows.every((r) => !r.paidUntil);

/** The same day next month, or its last day when there is no such day. */
export function monthAfter(from: Date): Date {
  const d = new Date(from);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + 1);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d;
}

function paidUntilFrom(remote: RemoteSubscription): Date | null {
  // Authorised, and the first full charge is still ahead: covered until then,
  // by the first-month price or by the subscription before this one.
  if (remote.status === "authenticated" && remote.start_at) return new Date(remote.start_at * 1000);
  // Only `active` means the current cycle is paid. A pending one has moved to
  // a cycle nobody has paid for yet, so it keeps the date it had.
  if (remote.status === "active" && remote.paid_count && remote.current_end) {
    return new Date(remote.current_end * 1000);
  }
  return null;
}

async function record(store: PlusStore, row: PlusRow, remote: RemoteSubscription): Promise<PlusRow> {
  const next = { ...row, status: remote.status, paidUntil: paidUntilFrom(remote) ?? row.paidUntil };
  await store.update(row.id, { status: next.status, paidUntil: next.paidUntil });
  return next;
}

/** Brings one subscription up to date with Razorpay. Safe to run any number
 *  of times. Null when it is not one of ours. */
export async function syncPlus(store: PlusStore, gateway: Gateway, id: string): Promise<PlusRow | null> {
  const row = await store.find(id);
  return row ? record(store, row, await gateway.fetch(id)) : null;
}

export type PlusCheckout = { subscriptionId: string };

export async function startPlus(
  store: PlusStore,
  gateway: Gateway,
  userId: string,
  plan: PlanKey,
  now = new Date(),
): Promise<PlusCheckout> {
  const open = openRow(await store.list(userId));
  if (open) {
    const fresh = (await syncPlus(store, gateway, open.id))!;
    if (RUNNING.includes(fresh.status)) {
      throw new PlusRefusal(
        fresh.ending ? "Your Plus is still running. You can start again when it ends." : "You already have Plus.",
      );
    }
    const age = now.getTime() - fresh.createdAt.getTime();
    // Closing Razorpay's window and coming back opens the same payment.
    if (fresh.status === "created" && fresh.plan === plan && age < PAY_WITHIN_MS / 2) {
      return { subscriptionId: fresh.id };
    }
    if (OPEN.includes(fresh.status)) {
      try {
        await record(store, fresh, await gateway.cancel(fresh.id, false));
      } catch (error) {
        console.error("[plus] could not close an unfinished payment:", error);
        throw new PlusRefusal("Another payment is still open. Try again in 30 minutes.");
      }
    }
  }

  const price = PLANS[plan];
  const remotePrice = await gateway.planPrice(plan);
  if (
    remotePrice.paise !== price.rupees * 100 ||
    remotePrice.currency !== PLUS.currency ||
    remotePrice.period !== price.period ||
    remotePrice.interval !== 1
  ) {
    throw new Error(`the Razorpay ${plan} plan does not match content/plus-prices.json`);
  }

  const rows = await store.list(userId);
  const firstMonth = plan === "monthly" && isNew(rows);
  const paidUntil = plusUntil(rows, now);
  const payBy = new Date(now.getTime() + PAY_WITHIN_MS);
  const created = await gateway.create({
    plan,
    cycles: price.cycles,
    // Coming back before the paid time is over: the new one starts where the
    // old one stops, so no day is paid for twice.
    startAt: firstMonth ? monthAfter(now) : paidUntil && paidUntil > payBy ? paidUntil : null,
    upfrontPaise: firstMonth ? PLUS.firstMonthRupees * 100 : null,
    payBy,
  });

  if (!(await store.add({ id: created.id, userId, plan, firstMonth }))) {
    await gateway.cancel(created.id, false).catch(() => undefined); // unpaid; it also expires
    throw new PlusRefusal("Another payment is already open. Finish it, or try again in 30 minutes.");
  }
  return { subscriptionId: created.id };
}

/** Compares in constant time, so a wrong signature leaks nothing. */
export function signedBy(secret: string, message: string, signature: string): boolean {
  const expected = Buffer.from(createHmac("sha256", secret).update(message).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** What the browser brings back from Razorpay's window. */
export async function confirmPlus(
  store: PlusStore,
  gateway: Gateway,
  keySecret: string,
  userId: string,
  paid: { subscriptionId: string; paymentId: string; signature: string },
  now = new Date(),
): Promise<{ until: Date | null }> {
  const row = await store.find(paid.subscriptionId);
  if (!row || row.userId !== userId || !signedBy(keySecret, `${paid.paymentId}|${row.id}`, paid.signature)) {
    throw new PlusRefusal("We could not check that payment. If money left your account, write to us.");
  }
  await syncPlus(store, gateway, row.id);
  return { until: plusUntil(await store.list(userId), now) };
}

/** Stops the renewals. What is already paid for stays until its end date. */
export async function cancelPlus(store: PlusStore, gateway: Gateway, userId: string): Promise<void> {
  const open = openRow(await store.list(userId));
  if (!open) throw new PlusRefusal("There is no subscription to cancel.");
  const fresh = (await syncPlus(store, gateway, open.id))!;
  if (!OPEN.includes(fresh.status) || fresh.ending) return;
  // Razorpay only cancels "at cycle end" once a cycle has begun. Before that,
  // cancelling now stops the charge, and paidUntil keeps the first month.
  await record(store, fresh, await gateway.cancel(fresh.id, fresh.status === "active"));
  await store.update(fresh.id, { ending: true });
}

/** Before an account is deleted: nobody may be charged for one that is gone. */
export async function endPlusNow(store: PlusStore, gateway: Gateway | null, userId: string): Promise<void> {
  const open = openRow(await store.list(userId));
  if (!open) return;
  if (!gateway) throw new Error("payments are not configured, but a subscription is open");
  const fresh = (await syncPlus(store, gateway, open.id))!;
  if (OPEN.includes(fresh.status)) await record(store, fresh, await gateway.cancel(fresh.id, false));
}
