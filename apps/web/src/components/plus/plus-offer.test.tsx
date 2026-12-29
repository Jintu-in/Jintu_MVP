import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { PLUS } from "@/lib/plus/prices";
import type { PlusView } from "@/lib/plus/server";

const actions = vi.hoisted(() => ({ startPlusCheckout: vi.fn(), confirmPlusCheckout: vi.fn(), cancelPlusSubscription: vi.fn() }));
const payInWindow = vi.hoisted(() => vi.fn());
vi.mock("@/actions/plus", () => actions);
vi.mock("@/lib/plus/checkout", () => ({ payInWindow }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { PlusOffer } from "./plus-offer";

const NEW: PlusView = { until: null, ending: false, canStart: true, isNew: true };

beforeEach(() => {
  vi.resetAllMocks();
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});

test("a new person sees the full renewal price beside the first-month price", async () => {
  render(<PlusOffer plus={NEW} signedIn />);
  await userEvent.click(screen.getByRole("button", { name: "See the plans" }));
  expect(screen.getByText(new RegExp(`₹${PLUS.firstMonthRupees} today. Then ₹${PLUS.monthlyRupees} a month, until you cancel`))).toBeVisible();
  await userEvent.click(screen.getByRole("radio", { name: /Yearly/ }));
  expect(screen.getByText(/₹999 a year, starting today, until you cancel/)).toBeVisible();
});

test("the pricing window closes before Razorpay's opens, and the payment is checked", async () => {
  actions.startPlusCheckout.mockResolvedValue({ data: { subscriptionId: "sub_1", keyId: "rzp_test_x", email: null } });
  actions.confirmPlusCheckout.mockResolvedValue({ data: { active: true } });
  payInWindow.mockImplementation(async () => {
    expect(document.querySelector("dialog")!.hasAttribute("open")).toBe(false);
    return { razorpay_payment_id: "pay_1", razorpay_subscription_id: "sub_1", razorpay_signature: "sig" };
  });
  render(<PlusOffer plus={NEW} signedIn />);
  await userEvent.click(screen.getByRole("button", { name: "See the plans" }));
  await userEvent.click(screen.getByRole("button", { name: "Continue to payment" }));
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("You have Jintu Plus"));
  expect(actions.confirmPlusCheckout).toHaveBeenCalledWith({ subscriptionId: "sub_1", paymentId: "pay_1", signature: "sig" });
});

test("cancelling is two taps", async () => {
  actions.cancelPlusSubscription.mockResolvedValue({ data: { cancelled: true } });
  render(<PlusOffer plus={{ until: "2027-02-10T06:00:00Z", ending: false, canStart: false, isNew: false }} signedIn />);
  await userEvent.click(screen.getByRole("button", { name: "Cancel Plus" }));
  await userEvent.click(screen.getByRole("button", { name: "Yes, cancel Plus" }));
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("You will not be charged again"));
});

test("a visitor is asked to sign in, never to pay", async () => {
  render(<PlusOffer plus={NEW} signedIn={false} />);
  await userEvent.click(screen.getByRole("button", { name: "See the plans" }));
  expect(screen.getByRole("link", { name: "Sign in to start" })).toHaveAttribute("href", "/join?next=/pricing");
  expect(screen.queryByRole("button", { name: "Continue to payment" })).toBeNull();
});
