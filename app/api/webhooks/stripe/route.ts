import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/database";
import {
  orderItem,
  orderStatusHistory,
  shopOrder,
  user,
} from "@/database/schemas";
import { sendOrderConfirmationEmail } from "@/lib/mail";
import { confirmPayment, expireOrder } from "@/lib/orders/payment";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const headerPayload = await headers();
  const signature = headerPayload.get("stripe-signature");

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    console.error("Missing stripe signature or STRIPE_WEBHOOK_SECRET");
    return NextResponse.json(
      { error: "Webhook secret or signature missing" },
      { status: 400 },
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(`Stripe Webhook signature verification failed: ${message}`);
    return NextResponse.json(
      { error: `Webhook Error: ${message}` },
      { status: 400 },
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId =
          session.metadata?.orderId || session.client_reference_id;

        if (!orderId) {
          console.warn("Stripe Checkout completed without orderId in metadata");
          break;
        }

        // Only mark paid if Stripe confirms payment_status is 'paid'
        if (session.payment_status !== "paid") {
          console.info(
            `Stripe Checkout completed for order ${orderId} but payment_status is ${session.payment_status}`,
          );
          break;
        }

        const paymentIntentId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null;

        const paidOrder = await confirmPayment({
          orderId,
          sessionId: session.id,
          paymentIntentId,
        });

        if (paidOrder) {
          // Fetch user and order items for email notification
          const [orderUser] = await db
            .select({ email: user.email })
            .from(user)
            .where(eq(user.id, paidOrder.userId))
            .limit(1);

          const items = await db
            .select()
            .from(orderItem)
            .where(eq(orderItem.orderId, orderId));

          const recipientEmail =
            session.customer_details?.email || orderUser?.email;

          if (recipientEmail) {
            sendOrderConfirmationEmail(recipientEmail, {
              orderNumber: paidOrder.orderNumber,
              customerName: paidOrder.shippingFullName,
              subtotal: paidOrder.subtotal,
              shipping: paidOrder.shipping,
              discount: paidOrder.discount,
              tax: paidOrder.tax,
              total: paidOrder.total,
              items: items.map((i) => ({
                title: i.title,
                sizeLabel: i.sizeLabel,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                totalPrice: i.totalPrice,
              })),
              shippingAddress: {
                fullName: paidOrder.shippingFullName,
                street: paidOrder.shippingStreet,
                city: paidOrder.shippingCity,
                country: paidOrder.shippingCountry,
              },
            }).catch((emailErr) =>
              console.error(
                "Stripe Webhook order confirmation email error:",
                emailErr,
              ),
            );
          }
        }
        break;
      }

      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId =
          session.metadata?.orderId || session.client_reference_id;

        if (orderId) {
          await expireOrder({ orderId, sessionId: session.id });
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const orderId = paymentIntent.metadata?.orderId;

        await db.transaction(async (tx) => {
          const [failedOrder] = await tx
            .update(shopOrder)
            .set({ paymentStatus: "failed" })
            .where(
              and(
                orderId
                  ? eq(shopOrder.id, orderId)
                  : eq(shopOrder.stripePaymentIntentId, paymentIntent.id),
                eq(shopOrder.status, "pending"),
                ne(shopOrder.paymentStatus, "paid"),
              ),
            )
            .returning({ id: shopOrder.id });
          if (!failedOrder) return;

          await tx.insert(orderStatusHistory).values({
            orderId: failedOrder.id,
            status: "pending",
            note: `Stripe payment failed: ${paymentIntent.last_payment_error?.message ?? "Declined"}`,
          });
        });
        break;
      }

      default:
        // Other events ignored silently
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    console.error("Error processing Stripe webhook:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
