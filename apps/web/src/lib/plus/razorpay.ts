import "server-only";
import type { PaymentsEnv } from "@/lib/env";
import type { Gateway, RemoteSubscription } from "./plus";
import { PLUS } from "./prices";

/** Razorpay's REST API, over fetch. Four calls do not need their SDK. */
export function razorpay(env: PaymentsEnv): Gateway {
  const auth = `Basic ${Buffer.from(`${env.keyId}:${env.keySecret}`).toString("base64")}`;

  async function call<T>(method: "GET" | "POST", path: string, body?: object): Promise<T> {
    const response = await fetch(`https://api.razorpay.com/v1${path}`, {
      method,
      headers: { authorization: auth, "content-type": "application/json" },
      body: body && JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const json = (await response.json().catch(() => null)) as
      | (T & { error?: { code?: string; description?: string } })
      | null;
    if (!response.ok || !json) {
      throw new Error(`razorpay ${method} ${path}: ${response.status} ${json?.error?.description ?? ""}`);
    }
    return json;
  }

  const seconds = (d: Date) => Math.floor(d.getTime() / 1000);

  return {
    async planPrice(plan) {
      const p = await call<{ period: string; interval: number; item: { amount: number; currency: string } }>(
        "GET",
        `/plans/${env.plans[plan]}`,
      );
      return { paise: p.item.amount, currency: p.item.currency, period: p.period, interval: p.interval };
    },
    create: ({ plan, cycles, startAt, upfrontPaise, payBy }) =>
      call<RemoteSubscription>("POST", "/subscriptions", {
        plan_id: env.plans[plan],
        total_count: cycles,
        customer_notify: true,
        expire_by: seconds(payBy),
        ...(startAt && { start_at: seconds(startAt) }),
        ...(upfrontPaise && {
          addons: [{ item: { name: "Jintu Plus, first month", amount: upfrontPaise, currency: PLUS.currency } }],
        }),
      }),
    fetch: (id) => call<RemoteSubscription>("GET", `/subscriptions/${id}`),
    cancel: (id, atCycleEnd) =>
      call<RemoteSubscription>("POST", `/subscriptions/${id}/cancel`, { cancel_at_cycle_end: atCycleEnd }),
  };
}
