/** Razorpay's payment window, loaded only when somebody chooses to pay. */
const SRC = "https://checkout.razorpay.com/v1/checkout.js";

export type PaidResponse = {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
};

type Options = {
  key: string;
  subscription_id: string;
  name: string;
  description: string;
  prefill: { email?: string };
  theme: { color: string };
  handler: (paid: PaidResponse) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: Options) => { open: () => void };
  }
}

function load(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SRC;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove(); // so that trying again really tries again
      reject(new Error("checkout.js did not load"));
    };
    document.head.append(script);
  });
}

/** Opens the window. Null when the person closes it without paying. */
export async function payInWindow(order: {
  keyId: string;
  subscriptionId: string;
  email: string | null;
  description: string;
}): Promise<PaidResponse | null> {
  await load();
  return new Promise((resolve) => {
    new window.Razorpay!({
      key: order.keyId,
      subscription_id: order.subscriptionId,
      name: "Jintu",
      description: order.description,
      prefill: { email: order.email ?? undefined },
      theme: { color: "#17758A" },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    }).open();
  });
}
