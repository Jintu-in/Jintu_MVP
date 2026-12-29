import prices from "@/content/plus-prices.json";

/**
 * What Jintu Plus costs. Change the numbers in content/plus-prices.json, then
 * run `pnpm plus:plans`: Razorpay fixes the amount of a plan
 * when it is made, so a new price needs a new plan. Checkout refuses to open
 * if the two disagree, so nobody is charged a price they were not shown.
 */
export const PLUS = prices;

export type PlanKey = "monthly" | "yearly";

export const PLANS: Record<PlanKey, { rupees: number; period: PlanKey; cycles: number }> = {
  // Ten years of cycles. Razorpay needs a number; people cancel when they like.
  monthly: { rupees: prices.monthlyRupees, period: "monthly", cycles: 120 },
  yearly: { rupees: prices.yearlyRupees, period: "yearly", cycles: 10 },
};

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** The yearly plan by the month, and how much less that is, both rounded so
 *  they never flatter us. */
export const yearlyPerMonth = Math.ceil(prices.yearlyRupees / 12);
export const yearlySaving = Math.floor((1 - prices.yearlyRupees / (prices.monthlyRupees * 12)) * 100);
