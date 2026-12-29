/**
 * Makes the two Jintu Plus plans in Razorpay's TEST mode, at the prices in
 * apps/web/src/content/plus-prices.json, and prints the lines to paste into
 * apps/web/.env.local.
 *
 *   pnpm plus:plans
 *
 * Run it again after changing a monthly or yearly price: Razorpay fixes a
 * plan's amount for good. The first-month price is not part of a plan.
 */
import { readFileSync } from "node:fs";

const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env;
if (!id?.startsWith("rzp_test_") || !secret) {
  console.error("Set RAZORPAY_KEY_ID (rzp_test_…) and RAZORPAY_KEY_SECRET first. Live keys are refused.");
  process.exit(1);
}

const prices = JSON.parse(
  readFileSync(new URL("../apps/web/src/content/plus-prices.json", import.meta.url), "utf8"),
);

for (const period of ["monthly", "yearly"]) {
  const response = await fetch("https://api.razorpay.com/v1/plans", {
    method: "POST",
    headers: {
      authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      period,
      interval: 1,
      item: { name: `Jintu Plus, ${period}`, amount: prices[`${period}Rupees`] * 100, currency: prices.currency },
    }),
  });
  const plan = await response.json();
  if (!response.ok) {
    console.error(`${period}: ${response.status} ${plan.error?.description ?? ""}`);
    process.exit(1);
  }
  console.log(`RAZORPAY_PLAN_${period.toUpperCase()}=${plan.id}`);
}
