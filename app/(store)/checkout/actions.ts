"use server";

import { createInsertSchema } from "drizzle-zod";
import { nanoid } from "nanoid";
import { and, eq, gte, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/database";
import {
  address,
  cart,
  cartItem,
  orderItem,
  orderStatusHistory,
  product,
  productVariant,
  shopOrder,
} from "@/database/schemas";
import { getServerSession } from "@/lib/auth/server";
import { calculateOrderTotals } from "@/lib/checkout";

export type CheckoutState = { error: string | null };

const checkoutFormSchema = z.object({
  addressId: z.uuid(),
  paymentMethod: z.literal("cod"),
  note: z.string().max(500).optional(),
  terms: z.literal("on"),
});

const orderInsertSchema = createInsertSchema(shopOrder).pick({
  orderNumber: true,
  userId: true,
  subtotal: true,
  shipping: true,
  discount: true,
  tax: true,
  total: true,
  shippingFullName: true,
  shippingPhone: true,
  shippingStreet: true,
  shippingCity: true,
  shippingState: true,
  shippingPostalCode: true,
  shippingCountry: true,
  shippingMethod: true,
  paymentMethod: true,
  customerNote: true,
});

export async function placeOrder(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const parsed = checkoutFormSchema.safeParse({
    addressId: formData.get("addressId"),
    paymentMethod: formData.get("paymentMethod"),
    note: formData.get("note") || undefined,
    terms: formData.get("terms"),
  });
  if (!parsed.success)
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid checkout details",
    };

  const session = await getServerSession();
  if (!session?.user?.id) return { error: "Please sign in to checkout" };

  let orderId: string;
  try {
    orderId = await db.transaction(async (tx) => {
      const [[shippingAddress], [userCart]] = await Promise.all([
        tx
          .select()
          .from(address)
          .where(
            and(
              eq(address.id, parsed.data.addressId),
              eq(address.userId, session.user.id),
            ),
          )
          .limit(1),
        tx
          .select({ id: cart.id, couponCode: cart.couponCode })
          .from(cart)
          .where(eq(cart.userId, session.user.id))
          .limit(1),
      ]);
      if (!shippingAddress || !userCart)
        throw new Error("Your cart or shipping address is unavailable");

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
      if (!items.length) throw new Error("Your cart is empty");
      if (items.some((item) => item.quantity > item.stock))
        throw new Error("One or more items are out of stock");

      const subtotal = items.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0,
      );
      const { shipping, tax, total } = calculateOrderTotals(subtotal);
      const orderValues = {
        orderNumber: `ORD-${nanoid(8).toUpperCase()}`,
        userId: session.user.id,
        subtotal: subtotal.toFixed(2),
        shipping: shipping.toFixed(2),
        discount: "0",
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
        paymentMethod: "cod" as const,
        customerNote: parsed.data.note ?? null,
      };
      if (!orderInsertSchema.safeParse(orderValues).success)
        throw new Error("Unable to create order");

      const [order] = await tx
        .insert(shopOrder)
        .values(orderValues)
        .returning({ id: shopOrder.id });
      await tx.insert(orderItem).values(
        items.map((item) => ({
          orderId: order.id,
          productVariantId: item.productVariantId,
          variantSku: item.sku,
          title: item.name,
          sizeLabel: item.size,
          imageUrl: null,
          quantity: item.quantity,
          unitPrice: item.price,
          totalPrice: (Number(item.price) * item.quantity).toFixed(2),
        })),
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
        if (!updated) throw new Error("One or more items are out of stock");
        await tx
          .update(product)
          .set({ totalStock: sql`${product.totalStock} - ${item.quantity}` })
          .where(eq(product.id, item.productId));
      }

      await tx
        .insert(orderStatusHistory)
        .values({ orderId: order.id, status: "pending", note: "Order placed" });
      await tx.delete(cartItem).where(eq(cartItem.cartId, userCart.id));
      return order.id;
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return {
      error: error instanceof Error ? error.message : "Unable to place order",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/cart");
  redirect(`/checkout/${orderId}`);
}
