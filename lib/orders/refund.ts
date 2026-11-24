import "server-only";
import { stripe } from "@/lib/stripe";

/**
 * Refunds a payment in full and throws if it fails.
 * Safe to retry: Stripe rejects a second full refund.
 */
export async function refundPayment(paymentIntentId: string | null) {
  if (!paymentIntentId) throw new Error("Order has no payment intent");

  try {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
    });
    if (refund.status === "failed" || refund.status === "canceled") {
      throw new Error(`Refund ${refund.id} is ${refund.status}`);
    }
  } catch (error) {
    const alreadyRefunded =
      error instanceof Error &&
      "code" in error &&
      error.code === "charge_already_refunded";
    if (!alreadyRefunded) throw error;
  }
}
