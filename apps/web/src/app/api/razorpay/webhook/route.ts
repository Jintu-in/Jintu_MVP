import { z } from "zod";
import { getPaymentsEnv } from "@/lib/env";
import { signedBy, syncPlus } from "@/lib/plus/plus";
import { razorpay } from "@/lib/plus/razorpay";
import { supabasePlusStore } from "@/lib/plus/store";

/**
 * Razorpay tells us here that a subscription changed: a renewal, a failed
 * payment, a cancellation made in their dashboard.
 *
 * The event is only a nudge. After the signature check we ask Razorpay for
 * the subscription as it is now, so repeats and late arrivals are harmless
 * and there is no list of handled events to keep.
 */
export const dynamic = "force-dynamic";

const event = z.object({
  payload: z.object({ subscription: z.object({ entity: z.object({ id: z.string() }) }) }),
});

export async function POST(request: Request) {
  const env = getPaymentsEnv();
  if (!env) return new Response("payments are closed", { status: 503 });

  // The exact bytes: parsing first and signing the result would not match.
  const body = await request.text();
  if (!signedBy(env.webhookSecret, body, request.headers.get("x-razorpay-signature") ?? "")) {
    return new Response("bad signature", { status: 401 });
  }

  let parsed;
  try {
    parsed = event.safeParse(JSON.parse(body));
  } catch {
    return new Response("not JSON", { status: 400 });
  }
  // Signed, but not about a subscription. Accept it, or it is sent again.
  if (!parsed.success) return new Response("ignored");

  try {
    await syncPlus(supabasePlusStore(), razorpay(env), parsed.data.payload.subscription.entity.id);
    return new Response("ok");
  } catch (error) {
    console.error("[razorpay webhook]", error);
    // Anything but 2xx makes Razorpay send it again later, which is the retry.
    return new Response("try again", { status: 500 });
  }
}
