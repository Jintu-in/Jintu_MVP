import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  cancelPlus, confirmPlus, endPlusNow, isNew, monthAfter, PlusRefusal, plusUntil, signedBy, startPlus, syncPlus,
  type Gateway, type PlusRow, type PlusStore, type RemoteSubscription,
} from "./plus";
import { PLANS, PLUS } from "./prices";

const NOW = new Date("2027-01-10T06:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const secs = (d: Date) => Math.floor(d.getTime() / 1000);
const plusDays = (n: number) => new Date(NOW.getTime() + n * DAY);
const OPEN = ["created", "authenticated", "active", "pending", "halted", "paused"];

/** The rules of the real table and of Razorpay, without either. */
function world() {
  const rows: PlusRow[] = [];
  const remote = new Map<string, RemoteSubscription>();
  const store: PlusStore = {
    list: async (u) => rows.filter((r) => r.userId === u).reverse().map((r) => ({ ...r })),
    find: async (id) => rows.find((r) => r.id === id) ?? null,
    add: async (r) => {
      if (rows.some((x) => x.userId === r.userId && OPEN.includes(x.status))) return false;
      rows.push({ ...r, status: "created", paidUntil: null, ending: false, createdAt: NOW });
      return true;
    },
    update: async (id, change) => void Object.assign(rows.find((r) => r.id === id)!, change),
  };
  const gateway = {
    planPrice: vi.fn<Gateway["planPrice"]>(async (p) => ({ paise: PLANS[p].rupees * 100, currency: "INR", period: p, interval: 1 })),
    create: vi.fn<Gateway["create"]>(async (i) => {
      const s: RemoteSubscription = { id: `sub_${remote.size + 1}`, status: "created", start_at: i.startAt && secs(i.startAt) };
      remote.set(s.id, s);
      return s;
    }),
    fetch: vi.fn<Gateway["fetch"]>(async (id) => ({ ...remote.get(id)! })),
    cancel: vi.fn<Gateway["cancel"]>(async (id, atEnd) => {
      const s = remote.get(id)!;
      if (atEnd && s.status !== "active") throw new Error("no cycle has begun");
      if (!atEnd) s.status = "cancelled";
      return { ...s };
    }),
  } satisfies Gateway;
  const set = (id: string, change: Partial<RemoteSubscription>) => void Object.assign(remote.get(id)!, change);
  return { store, gateway, rows, set };
}

let w: ReturnType<typeof world>;
beforeEach(() => { w = world(); });
const start = (plan: "monthly" | "yearly" = "monthly", user = "asha") => startPlus(w.store, w.gateway, user, plan, NOW);
const until = async (now = NOW) => plusUntil(await w.store.list("asha"), now);
/** Pays for the first month and lets the webhook arrive. */
async function firstMonthPaid() {
  const { subscriptionId: id } = await start();
  w.set(id, { status: "authenticated" });
  await syncPlus(w.store, w.gateway, id);
  return id;
}

describe("starting", () => {
  test("a new person pays the first-month price now and the full price a month later", async () => {
    await start();
    expect(w.gateway.create).toHaveBeenCalledWith(
      expect.objectContaining({ plan: "monthly", upfrontPaise: PLUS.firstMonthRupees * 100, startAt: new Date("2027-02-10T06:00:00Z") }),
    );
  });
  test("yearly is charged in full today", async () => {
    await start("yearly");
    expect(w.gateway.create).toHaveBeenCalledWith(expect.objectContaining({ upfrontPaise: null, startAt: null }));
  });
  test("the first-month price is given once, and the new plan starts after the paid time", async () => {
    await firstMonthPaid();
    await cancelPlus(w.store, w.gateway, "asha");
    expect(isNew(await w.store.list("asha"))).toBe(false);
    await start();
    expect(w.gateway.create).toHaveBeenLastCalledWith(
      expect.objectContaining({ upfrontPaise: null, startAt: new Date("2027-02-10T06:00:00Z") }),
    );
  });
  test("giving up at the payment window does not use up the offer", async () => {
    await start();
    expect(isNew(await w.store.list("asha"))).toBe(true);
  });
  test("coming back opens the same payment; changing plan closes the old one", async () => {
    const first = await start();
    expect(await start()).toEqual(first);
    const second = await start("yearly");
    expect(second).not.toEqual(first);
    expect(w.gateway.cancel).toHaveBeenCalledWith(first.subscriptionId, false);
  });
  test("nobody pays twice, even when the webhook has not arrived", async () => {
    const { subscriptionId } = await start();
    w.set(subscriptionId, { status: "active", paid_count: 1, current_end: secs(plusDays(30)) });
    await expect(start("yearly")).rejects.toThrow(PlusRefusal);
    expect(w.gateway.create).toHaveBeenCalledTimes(1);
  });
  test("losing a race with another tab closes the extra one", async () => {
    w.store.add = async () => false;
    await expect(start()).rejects.toThrow(PlusRefusal);
    expect(w.gateway.cancel).toHaveBeenCalledWith("sub_1", false);
  });
  test("a price that is not the one on the page is never charged", async () => {
    w.gateway.planPrice.mockResolvedValue({ paise: 99900, currency: "INR", period: "monthly", interval: 1 });
    await expect(start()).rejects.toThrow(/does not match/);
    expect(w.gateway.create).not.toHaveBeenCalled();
  });
});

describe("how long it lasts", () => {
  test("nothing before a payment, then the paid time", async () => {
    await start();
    expect(await until()).toBeNull();
    await firstMonthPaid();
    expect(await until()).toEqual(new Date("2027-02-10T06:00:00Z"));
  });
  test("a renewal extends it, and hearing about it twice changes nothing", async () => {
    const id = await firstMonthPaid();
    w.set(id, { status: "active", paid_count: 1, current_end: secs(plusDays(59)) });
    await syncPlus(w.store, w.gateway, id);
    await syncPlus(w.store, w.gateway, id);
    expect(await until()).toEqual(plusDays(59));
  });
  test("a failed renewal gets three days, not a free month", async () => {
    const id = await firstMonthPaid();
    w.set(id, { status: "pending", paid_count: 0, current_end: secs(plusDays(59)) });
    await syncPlus(w.store, w.gateway, id);
    expect(await until(plusDays(33))).not.toBeNull();
    expect(await until(plusDays(35))).toBeNull();
  });
  test("an event about a subscription that is not ours is ignored", async () => {
    expect(await syncPlus(w.store, w.gateway, "sub_other")).toBeNull();
    expect(w.gateway.fetch).not.toHaveBeenCalled();
  });
});

describe("coming back from the payment window", () => {
  const sign = (id: string) => createHmac("sha256", "s3cret").update(`pay_1|${id}`).digest("hex");
  test("a real payment opens Plus", async () => {
    const { subscriptionId } = await start();
    w.set(subscriptionId, { status: "authenticated" });
    const paid = { subscriptionId, paymentId: "pay_1", signature: sign(subscriptionId) };
    expect((await confirmPlus(w.store, w.gateway, "s3cret", "asha", paid, NOW)).until).not.toBeNull();
    await expect(confirmPlus(w.store, w.gateway, "s3cret", "ravi", paid, NOW)).rejects.toThrow(PlusRefusal);
    await expect(confirmPlus(w.store, w.gateway, "s3cret", "asha", { ...paid, signature: "00" }, NOW)).rejects.toThrow(PlusRefusal);
  });
  test("signatures: exact or nothing", () => {
    const good = createHmac("sha256", "k").update("body").digest("hex");
    expect(signedBy("k", "body", good)).toBe(true);
    for (const bad of ["", good.slice(1), good.replace(/.$/, (c) => (c === "0" ? "1" : "0"))]) expect(signedBy("k", "body", bad)).toBe(false);
    expect(signedBy("k", "body ", good)).toBe(false);
  });
});

describe("ending", () => {
  test("cancelling in the first month stops the next charge and keeps the month", async () => {
    const id = await firstMonthPaid();
    await cancelPlus(w.store, w.gateway, "asha");
    expect(w.gateway.cancel).toHaveBeenCalledWith(id, false);
    expect(await until(plusDays(30))).not.toBeNull();
    expect(await until(plusDays(32))).toBeNull(); // no grace: there is no renewal to wait for
  });
  test("cancelling later runs to the end of the paid time, once", async () => {
    const id = await firstMonthPaid();
    w.set(id, { status: "active", paid_count: 1, current_end: secs(plusDays(59)) });
    await cancelPlus(w.store, w.gateway, "asha");
    await cancelPlus(w.store, w.gateway, "asha");
    expect(w.gateway.cancel).toHaveBeenCalledTimes(1);
    expect(w.gateway.cancel).toHaveBeenCalledWith(id, true);
    expect(await until()).toEqual(plusDays(59));
    await expect(start()).rejects.toThrow(/still running/);
  });
  test("deleting an account stops the payments first, or fails", async () => {
    await endPlusNow(w.store, null, "asha"); // never subscribed: nothing to do
    const id = await firstMonthPaid();
    await expect(endPlusNow(w.store, null, "asha")).rejects.toThrow();
    await endPlusNow(w.store, w.gateway, "asha");
    expect(w.gateway.cancel).toHaveBeenCalledWith(id, false);
  });
});

test("a month after the 31st is the last day of a short month", () => {
  expect(monthAfter(new Date("2027-01-31T10:00:00Z"))).toEqual(new Date("2027-02-28T10:00:00Z"));
  expect(monthAfter(new Date("2027-12-15T10:00:00Z"))).toEqual(new Date("2028-01-15T10:00:00Z"));
});

test("staying a year costs less than twelve months, and the first month less than either", () => {
  expect(PLUS.yearlyRupees).toBeLessThan(PLUS.monthlyRupees * 12);
  expect(PLUS.firstMonthRupees).toBeLessThan(PLUS.monthlyRupees);
});
