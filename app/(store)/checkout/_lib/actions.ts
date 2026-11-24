"use server";

import { and, eq, gte, lte, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/database";
import {
  address,
  cart,
  cartItem,
  coupon,
  couponUsage,
  orderItem,
  orderStatusHistory,
  product,
  productVariant,
  shopOrder,
} from "@/database/schemas";
import { getCurrentUser } from "@/lib/auth/dal";
import { calculateOrderTotals } from "@/lib/checkout";
import { sendOrderConfirmationEmail } from "@/lib/mail";
import {
  checkoutFormSchema,
  orderInsertSchema,
} from "./validations";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import {
  ValidationError,
  UnauthorizedError,
  NotFoundError,
} from "@/lib/errors";

export type CheckoutState = { error: string | null };

type OrderTransactionResult = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string | null;
  subtotal: string;
  shipping: string;
  discount: string;
  tax: string;
  total: string;
  shippingAddress: {
    fullName: string;
    street: string;
    city: string;
    country: string;
  };
  items: Array<{
    title: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: string;
    totalPrice: string;
  }>;
};

export async function placeOrder(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  let orderResult: OrderTransactionResult;

  try {
    const parsed = checkoutFormSchema.safeParse({
      addressId: formData.get("addressId"),
      paymentMethod: formData.get("paymentMethod"),
      note: formData.get("note") || undefined,
      terms: formData.get("terms"),
    });

    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid checkout details",
      );
    }

    const user = await getCurrentUser();
    if (!user?.id) {
      throw new UnauthorizedError("Please sign in to complete checkout");
    }

    orderResult = await db.transaction(async (tx) => {
      const [[shippingAddress], [userCart]] = await Promise.all([
        tx
          .select()
          .from(address)
          .where(
            and(
              eq(address.id, parsed.data.addressId),
              eq(address.userId, user.id),
            ),
          )
          .limit(1),
        tx
          .select({ id: cart.id, couponCode: cart.couponCode })
          .from(cart)
          .where(eq(cart.userId, user.id))
          .limit(1),
      ]);

      if (!shippingAddress || !userCart) {
        throw new NotFoundError("Your cart or shipping address is unavailable");
      }

      const items = await tx
        .select({
          cartItemId: cartItem.id,
          productId: product.id,
          productVariantId: productVariant.id,
          size: cartItem.size,
          quantity: cartItem.quantity,
          price: product.price,
          name: product.name,
          stock: productVariant.stock,
          sku: productVariant.sku,
          variantImages: productVariant.variantImages,
        })
        .from(cartItem)
        .innerJoin(
          productVariant,
          eq(productVariant.id, cartItem.productVariantId),
        )
        .innerJoin(
          product,
          and(
            eq(product.id, productVariant.productId),
            eq(product.isActive, true),
          ),
        )
        .where(eq(cartItem.cartId, userCart.id));

      if (!items.length) {
        throw new ValidationError("Your cart is empty");
      }

      if (items.some((item) => item.quantity > item.stock)) {
        throw new ValidationError("One or more items are out of stock");
      }

      const subtotal = items.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0,
      );

      // Validate & calculate active coupon if attached to cart
      let discountAmount = 0;
      let appliedCoupon: typeof coupon.$inferSelect | null = null;

      if (userCart.couponCode) {
        const now = new Date();
        const [foundCoupon] = await tx
          .select()
          .from(coupon)
          .where(
            and(
              eq(coupon.code, userCart.couponCode),
              eq(coupon.isActive, true),
              lte(coupon.validFrom, now),
              gte(coupon.validUntil, now),
            ),
          )
          .limit(1);

        if (foundCoupon && foundCoupon.usedCount < foundCoupon.usageLimit) {
          const minPurchase = foundCoupon.minimumPurchase
            ? Number(foundCoupon.minimumPurchase)
            : 0;

          if (subtotal >= minPurchase) {
            const userUsages = await tx
              .select({ id: couponUsage.id })
              .from(couponUsage)
              .where(
                and(
                  eq(couponUsage.couponId, foundCoupon.id),
                  eq(couponUsage.userId, user.id),
                ),
              );

            if (userUsages.length < foundCoupon.perUserLimit) {
              appliedCoupon = foundCoupon;
              if (foundCoupon.discountType === "percentage") {
                const rawDiscount = (subtotal * Number(foundCoupon.discountValue)) / 100;
                const maxDiscount = foundCoupon.maximumDiscount
                  ? Number(foundCoupon.maximumDiscount)
                  : Infinity;
                discountAmount = Math.min(rawDiscount, maxDiscount, subtotal);
              } else {
                // fixed amount
                discountAmount = Math.min(Number(foundCoupon.discountValue), subtotal);
              }
            }
          }
        }
      }

      const { shipping, tax, total } = calculateOrderTotals(subtotal, discountAmount);

      const orderNumber = `ORD-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;

      const orderValues = {
        orderNumber,
        userId: user.id,
        subtotal: subtotal.toFixed(2),
        shipping: shipping.toFixed(2),
        discount: discountAmount.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        shippingFullName: shippingAddress.fullName,
        shippingPhone: shippingAddress.phone,
        shippingStreet: shippingAddress.street,
        shippingCity: shippingAddress.city,
        shippingState: shippingAddress.state,
        shippingPostalCode: shippingAddress.postalCode,
        shippingCountry: shippingAddress.country,
        shippingMethod: "standard",
        paymentMethod: parsed.data.paymentMethod,
        customerNote: parsed.data.note ?? null,
        couponCode: appliedCoupon?.code ?? null,
        couponDiscountType: appliedCoupon?.discountType ?? null,
        couponDiscountValue: appliedCoupon ? appliedCoupon.discountValue : null,
      };

      const orderParsed = orderInsertSchema.safeParse(orderValues);
      if (!orderParsed.success) {
        throw new Error("Unable to create order with provided details");
      }

      const [order] = await tx
        .insert(shopOrder)
        .values(orderValues)
        .returning({ id: shopOrder.id });

      // Track coupon usage and update used count
      if (appliedCoupon) {
        await tx.insert(couponUsage).values({
          couponId: appliedCoupon.id,
          userId: user.id,
        });

        await tx
          .update(coupon)
          .set({ usedCount: sql`${coupon.usedCount} + 1` })
          .where(eq(coupon.id, appliedCoupon.id));
      }

      await tx.insert(orderItem).values(
        items.map((item) => {
          const primaryImage =
            item.variantImages?.find((img) => img.primary)?.image_path ??
            item.variantImages?.[0]?.image_path ??
            null;

          return {
            orderId: order.id,
            productVariantId: item.productVariantId,
            variantSku: item.sku,
            title: item.name,
            sizeLabel: item.size,
            imageUrl: primaryImage,
            quantity: item.quantity,
            unitPrice: item.price,
            totalPrice: (Number(item.price) * item.quantity).toFixed(2),
          };
        }),
      );


      for (const item of items) {
        const [updated] = await tx
          .update(productVariant)
          .set({ stock: sql`${productVariant.stock} - ${item.quantity}` })
          .where(
            and(
              eq(productVariant.sku, item.sku),
              gte(productVariant.stock, item.quantity),
            ),
          )
          .returning({ id: productVariant.id });

        if (!updated) {
          throw new Error("One or more items became unavailable during checkout");
        }

        await tx
          .update(product)
          .set({ totalStock: sql`${product.totalStock} - ${item.quantity}` })
          .where(eq(product.id, item.productId));
      }

      await tx
        .insert(orderStatusHistory)
        .values({ orderId: order.id, status: "pending", note: "Order placed" });

      await tx.delete(cartItem).where(eq(cartItem.cartId, userCart.id));

      return {
        id: order.id,
        orderNumber,
        customerName: user.name || shippingAddress.fullName,
        customerEmail: user.email,
        subtotal: subtotal.toFixed(2),
        shipping: shipping.toFixed(2),
        discount: discountAmount.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        shippingAddress: {
          fullName: shippingAddress.fullName,
          street: shippingAddress.street,
          city: shippingAddress.city,
          country: shippingAddress.country,
        },
        items: items.map((i) => ({
          title: i.name,
          sizeLabel: i.size,
          quantity: i.quantity,
          unitPrice: i.price,
          totalPrice: (Number(i.price) * i.quantity).toFixed(2),
        })),
      };
    });

    if (parsed.data.paymentMethod === "card") {
      const appUrl = (
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      ).replace(/\/$/, "");

      let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
      if (Number(orderResult.discount) > 0) {
        try {
          const coupon = await stripe.coupons.create({
            amount_off: Math.round(Number(orderResult.discount) * 100),
            currency: "sar",
            duration: "once",
            name: `Discount (${orderResult.orderNumber})`,
          });
          discounts = [{ coupon: coupon.id }];
        } catch (couponError) {
          console.error("Failed to create Stripe coupon:", couponError);
          throw new Error("Unable to apply discount to payment. Please try again.");
        }
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        customer_email: user.email,
        client_reference_id: orderResult.id,
        metadata: {
          orderId: orderResult.id,
          orderNumber: orderResult.orderNumber,
          userId: user.id,
        },
        line_items: [
          ...orderResult.items.map((item) => ({
            price_data: {
              currency: "sar",
              product_data: {
                name: item.title,
                description: `Size: ${item.sizeLabel}`,
              },
              unit_amount: Math.round(Number(item.unitPrice) * 100),
            },
            quantity: item.quantity,
          })),
          ...(Number(orderResult.tax) > 0
            ? [
                {
                  price_data: {
                    currency: "sar",
                    product_data: {
                      name: "VAT (15%)",
                    },
                    unit_amount: Math.round(Number(orderResult.tax) * 100),
                  },
                  quantity: 1,
                },
              ]
            : []),
        ],
        ...(discounts ? { discounts } : {}),
        ...(Number(orderResult.shipping) > 0
          ? {
              shipping_options: [
                {
                  shipping_rate_data: {
                    type: "fixed_amount" as const,
                    fixed_amount: {
                      amount: Math.round(Number(orderResult.shipping) * 100),
                      currency: "sar",
                    },
                    display_name: "Standard Delivery",
                  },
                },
              ],
            }
          : {}),
        success_url: `${appUrl}/checkout/${orderResult.id}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/checkout?canceled=true`,
      });

      if (!session.url) {
        throw new Error("Unable to initialize Stripe checkout session");
      }

      revalidatePath("/", "layout");
      revalidatePath("/cart");
      revalidatePath("/account/orders");
      redirect(session.url);
    }

    if (orderResult.customerEmail) {
      sendOrderConfirmationEmail(orderResult.customerEmail, {
        orderNumber: orderResult.orderNumber,
        customerName: orderResult.customerName,
        subtotal: orderResult.subtotal,
        shipping: orderResult.shipping,
        discount: orderResult.discount,
        tax: orderResult.tax,
        total: orderResult.total,
        items: orderResult.items,
        shippingAddress: orderResult.shippingAddress,
      }).catch((err) =>
        console.error("Failed to send order confirmation email:", err),
      );
    }
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) {
      // Next.js redirect internal throw
      throw error;
    }
    console.error("Checkout error:", error);
    return {
      error: error instanceof Error ? error.message : "Unable to place order",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/cart");
  revalidatePath("/account/orders");
  redirect(`/checkout/${orderResult.id}`);
}

