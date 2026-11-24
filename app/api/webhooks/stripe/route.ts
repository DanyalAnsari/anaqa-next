import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/database";
import {
  orderItem,
  orderStatusHistory,
  shopOrder,
  user,
} from "@/database/schemas";
import { sendOrderConfirmationEmail } from "@/lib/mail";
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

        const [existingOrder] = await db
          .select()
          .from(shopOrder)
          .where(eq(shopOrder.id, orderId))
          .limit(1);

        if (
          existingOrder &&
          existingOrder.status !== "cancelled" &&
          existingOrder.paymentStatus !== "paid"
        ) {
          await db.transaction(async (tx) => {
            await tx
              .update(shopOrder)
              .set({
                paymentStatus: "paid",
                status: "confirmed",
                stripePaymentIntentId: paymentIntentId,
                paidAt: new Date(),
              })
              .where(eq(shopOrder.id, orderId));

            await tx.insert(orderStatusHistory).values({
              orderId,
              status: "confirmed",
              note: `Payment confirmed via Stripe (Session: ${session.id})`,
            });
          });

          // Fetch user and order items for email notification
          const [orderUser] = await db
            .select({ email: user.email })
            .from(user)
            .where(eq(user.id, existingOrder.userId))
            .limit(1);

          const items = await db
            .select()
            .from(orderItem)
            .where(eq(orderItem.orderId, orderId));

          const recipientEmail =
            session.customer_details?.email || orderUser?.email;

          if (recipientEmail) {
            sendOrderConfirmationEmail(recipientEmail, {
              orderNumber: existingOrder.orderNumber,
              customerName: existingOrder.shippingFullName,
              subtotal: existingOrder.subtotal,
              shipping: existingOrder.shipping,
              discount: existingOrder.discount,
              tax: existingOrder.tax,
              total: existingOrder.total,
              items: items.map((i) => ({
                title: i.title,
                sizeLabel: i.sizeLabel,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                totalPrice: i.totalPrice,
              })),
              shippingAddress: {
                fullName: existingOrder.shippingFullName,
                street: existingOrder.shippingStreet,
                city: existingOrder.shippingCity,
                country: existingOrder.shippingCountry,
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
          const [existingOrder] = await db
            .select()
            .from(shopOrder)
            .where(eq(shopOrder.id, orderId))
            .limit(1);

          if (
            existingOrder &&
            existingOrder.paymentStatus !== "paid" &&
            existingOrder.status !== "cancelled"
          ) {
            await db.transaction(async (tx) => {
              await tx
                .update(shopOrder)
                .set({ status: "cancelled", paymentStatus: "failed" })
                .where(eq(shopOrder.id, orderId));

              await tx.insert(orderStatusHistory).values({
                orderId,
                status: "cancelled",
                note: `Stripe checkout session expired (${session.id})`,
              });
            });
          }
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const orderId = paymentIntent.metadata?.orderId;
        const [failedOrder] = await db
          .select({ id: shopOrder.id })
          .from(shopOrder)
          .where(
            orderId
              ? eq(shopOrder.id, orderId)
              : eq(shopOrder.stripePaymentIntentId, paymentIntent.id),
          )
          .limit(1);

        if (failedOrder) {
          await db.transaction(async (tx) => {
            await tx
              .update(shopOrder)
              .set({ paymentStatus: "failed" })
              .where(eq(shopOrder.id, failedOrder.id));

            await tx.insert(orderStatusHistory).values({
              orderId: failedOrder.id,
              status: "pending",
              note: `Stripe payment failed: ${paymentIntent.last_payment_error?.message ?? "Declined"}`,
            });
          });
        }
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
