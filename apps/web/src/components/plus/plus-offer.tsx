"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cancelPlusSubscription, confirmPlusCheckout, startPlusCheckout } from "@/actions/plus";
import { payInWindow } from "@/lib/plus/checkout";
import { PLUS, rupees, yearlyPerMonth, yearlySaving, type PlanKey } from "@/lib/plus/prices";
import type { PlusView } from "@/lib/plus/server";
import { cn } from "@/lib/utils";

/**
 * Jintu Plus: the card on /pricing, and the pricing window it opens.
 *
 * Two offers do two jobs. The first-month price lets a new person try it for
 * little. The yearly price is for staying. Neither is allowed to be a trap:
 * the full renewal price is as large as the offer, nothing counts down, and
 * cancelling is two taps on this same page, with no page asking why.
 */
const PRIMARY =
  "flex min-h-12 items-center justify-center rounded-2xl bg-brand-700 px-6 text-[16px] font-medium text-white hover:bg-brand-800 disabled:opacity-60";
const QUIET =
  "flex min-h-12 items-center justify-center rounded-2xl border border-ink-200 px-6 text-[16px] font-medium text-ink-900";

const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

const SORRY = "Something went wrong. No new payment was started. Please try again.";

export function PlusOffer({ plus, signedIn }: { plus: PlusView; signedIn: boolean }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [plan, setPlan] = useState<PlanKey>("monthly");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  // The same, for while the window is open and covers the card.
  const [problem, setProblem] = useState<string | null>(null);

  const monthly = `${rupees(PLUS.monthlyRupees)} a month`;
  const yearly = `${rupees(PLUS.yearlyRupees)} a year`;
  const thenPrice = plan === "monthly" ? monthly : yearly;
  // Paid time left over from a cancelled plan: the new one starts after it.
  const terms = plus.until
    ? `Nothing to pay today. ${thenPrice} from ${dateOf(plus.until)}, until you cancel.`
    : plan === "monthly" && plus.isNew
      ? `${rupees(PLUS.firstMonthRupees)} today. Then ${monthly}, until you cancel.`
      : `${thenPrice}, starting today, until you cancel.`;

  async function pay() {
    setBusy(true);
    setNote(null);
    setProblem(null);
    let paying = false;
    try {
      const started = await startPlusCheckout({ plan });
      if (!started?.data) {
        setProblem(started?.serverError ?? SORRY);
        return;
      }
      // A <dialog> sits above everything, Razorpay's window included.
      dialog.current?.close();
      const paid = await payInWindow({ ...started.data, description: terms });
      if (!paid) return;
      paying = true;
      const done = await confirmPlusCheckout({
        subscriptionId: started.data.subscriptionId,
        paymentId: paid.razorpay_payment_id,
        signature: paid.razorpay_signature,
      });
      setNote(
        done?.serverError ??
          (done?.data?.active ? "You have Jintu Plus. Thank you." : "Payment received. Plus opens in a few minutes."),
      );
      router.refresh();
    } catch {
      if (paying) setNote("Your payment went through. Plus opens in a few minutes.");
      else if (dialog.current?.open) setProblem(SORRY);
      else setNote(SORRY);
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    setBusy(true);
    try {
      const done = await cancelPlusSubscription();
      setNote(done?.data ? "Cancelled. You will not be charged again." : (done?.serverError ?? "That did not work. Please try again."));
      if (done?.data) router.refresh();
    } catch {
      setNote("That did not work. Please try again.");
    } finally {
      setAsking(false);
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="plus" className="flex flex-col items-start gap-3 rounded-[24px] bg-white p-[22px] shadow-[0_1px_2px_rgba(12,42,48,0.06),0_10px_28px_rgba(12,42,48,0.08)] lg:p-8">
      <TestMode />
      <h2 id="plus" className="t-card text-ink-900">Jintu Plus</h2>

      {plus.until ? (
        <p className="text-[16px] leading-[1.6] text-ink-900">
          {plus.ending ? `Yours until ${dateOf(plus.until)}. It will not renew.` : `Yours. Renews on ${dateOf(plus.until)}.`}
        </p>
      ) : (
        <p className="text-[16px] leading-[1.6] text-ink-900">
          {plus.isNew ? `First month ${rupees(PLUS.firstMonthRupees)}, then ${monthly}.` : `${monthly}, or ${yearly}.`} Cancel any time.
        </p>
      )}

      {plus.canStart ? (
        <button type="button" className={PRIMARY} onClick={() => { setNote(null); setProblem(null); dialog.current?.showModal(); }}>
          {plus.isNew ? "See the plans" : "Start again"}
        </button>
      ) : plus.ending ? null : asking ? (
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className={QUIET} disabled={busy} onClick={cancel}>Yes, cancel Plus</button>
          <button type="button" className={QUIET} disabled={busy} onClick={() => setAsking(false)}>Keep Plus</button>
        </div>
      ) : (
        <button type="button" className={QUIET} onClick={() => setAsking(true)}>Cancel Plus</button>
      )}
      <p role="status" className="text-[15px] leading-[1.6] text-ink-900 empty:hidden">{note}</p>

      <dialog
        ref={dialog}
        aria-labelledby="plus-title"
        className="m-auto max-h-[92dvh] w-[min(480px,calc(100vw-24px))] overflow-y-auto rounded-[24px] bg-white p-[22px] text-ink-900 sm:p-7"
      >
        <div className="flex flex-col gap-4">
          <TestMode />
          <div className="flex items-start justify-between gap-3">
            <h2 id="plus-title" className="t-card">{plus.isNew ? "Try Jintu Plus" : "Jintu Plus"}</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              className="-mt-2 -mr-2 flex size-12 flex-none items-center justify-center rounded-full text-ink-900 hover:bg-ink-50"
            >
              <svg aria-hidden width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[15.5px] leading-[1.55]">
            {PLUS.includes.map((line) => (
              <li key={line} className="flex gap-2.5">
                <svg aria-hidden className="mt-1 flex-none text-brand-700" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                {line}
              </li>
            ))}
          </ul>

          <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
            <legend className="sr-only">Choose a plan</legend>
            <Plan
              checked={plan === "monthly"}
              onPick={() => setPlan("monthly")}
              name="Monthly"
              price={plus.isNew ? `${rupees(PLUS.firstMonthRupees)} for the first month` : monthly}
              detail={plus.isNew ? `Then ${monthly}` : "Pay as you go"}
              tag={plus.isNew ? `${rupees(PLUS.monthlyRupees - PLUS.firstMonthRupees)} off` : null}
            />
            <Plan
              checked={plan === "yearly"}
              onPick={() => setPlan("yearly")}
              name="Yearly"
              price={yearly}
              detail={`About ${rupees(yearlyPerMonth)} a month`}
              tag={`${yearlySaving}% less`}
            />
          </fieldset>

          <p className="text-[15px] leading-[1.6]">
            {terms} Full refund if you ask in the first 7 days.
          </p>

          {signedIn ? (
            <button type="button" className={PRIMARY} disabled={busy} onClick={pay}>
              {busy ? "Opening payment…" : "Continue to payment"}
            </button>
          ) : (
            <Link href="/join?next=/pricing" className={PRIMARY}>Sign in to start</Link>
          )}
          <p role="alert" className="text-[15px] leading-[1.6] text-risk-700 empty:hidden">{problem}</p>
          <p className="text-[14px] leading-[1.6] text-ink-600">{PLUS.staysFree}</p>
        </div>
      </dialog>
    </section>
  );
}

function TestMode() {
  return (
    <p className="self-start rounded-full bg-warn-bg px-3 py-1 text-[13px] font-medium text-warn-700">
      Test mode. No real money. Prices not final.
    </p>
  );
}

function Plan({ checked, onPick, name, price, detail, tag }: {
  checked: boolean;
  onPick: () => void;
  name: string;
  price: string;
  detail: string;
  tag: string | null;
}) {
  return (
    <label
      className={cn(
        "flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-700",
        checked ? "border-brand-700 bg-brand-50" : "border-ink-200 bg-white",
      )}
    >
      <input type="radio" name="plus-plan" checked={checked} onChange={onPick} className="size-5 flex-none accent-brand-700" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[14px]">{name}</span>
        <span className="text-[18px] leading-[1.35] font-medium">{price}</span>
        <span className="text-[15px]">{detail}</span>
      </span>
      {tag ? <span className="flex-none rounded-full bg-amber-500 px-2.5 py-1 text-[13px] font-medium text-ink-900">{tag}</span> : null}
    </label>
  );
}
