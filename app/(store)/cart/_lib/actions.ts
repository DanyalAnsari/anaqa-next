"use server";

import { and, eq, gte, lte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import {
  cart,
  cartItem,
  coupon,
  couponUsage,
  product,
  productVariant,
} from "@/database/schemas";
import { getServerSession } from "@/lib/auth/server";
import {
  addToCartSchema,
  updateCartItemQuantitySchema,
  cartItemIdSchema,
  applyCouponSchema,
} from "./validations";
import type { ActionResult } from "@/types";

async function getAuthUserId() {
  const session = await getServerSession();
  return session?.user?.id;
}

async function getUserCart(userId: string) {
  const [userCart] = await db
    .select({ id: cart.id })
    .from(cart)
    .where(eq(cart.userId, userId))
    .limit(1);
  return userCart;
}

function revalidateCart() {
  revalidatePath("/", "layout");
  revalidatePath("/cart");
  revalidatePath("/checkout");
}

export type CartActionResult =
  | { success: true; itemId?: string }
  | { success: false; error: string };

export async function addToCart(
  productId: string,
  size: string,
  quantity: number,
): Promise<CartActionResult> {
  const parsed = addToCartSchema.safeParse({ productId, size, quantity });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid cart item input",
    };
  }

  try {
    const userId = await getAuthUserId();
    if (!userId) {
      return { success: false, error: "Please sign in to add items to your cart." };
    }

    const [variant] = await db
      .select({
        id: productVariant.id,
        price: product.price,
        stock: productVariant.stock,
      })
      .from(productVariant)
      .innerJoin(product, eq(productVariant.productId, product.id))
      .where(
        and(
          eq(productVariant.productId, parsed.data.productId),
          eq(productVariant.size, parsed.data.size),
          eq(product.isActive, true),
        ),
      )
      .limit(1);

    if (!variant) {
      return { success: false, error: "Product variant is unavailable" };
    }

    await db
      .insert(cart)
      .values({ userId })
      .onConflictDoNothing({ target: cart.userId });

    const userCart = await getUserCart(userId);
    if (!userCart) {
      return { success: false, error: "Failed to initialize cart" };
    }

    const [existing] = await db
      .select({ id: cartItem.id, quantity: cartItem.quantity })
      .from(cartItem)
      .where(
        and(
          eq(cartItem.cartId, userCart.id),
          eq(cartItem.productVariantId, variant.id),
          eq(cartItem.size, parsed.data.size),
        ),
      )
      .limit(1);

    const nextQuantity = (existing?.quantity ?? 0) + parsed.data.quantity;
    if (nextQuantity > variant.stock) {
      return {
        success: false,
        error: `Only ${variant.stock} item(s) currently available in stock`,
      };
    }

    let resultItemId: string;

    if (existing) {
      await db
        .update(cartItem)
        .set({ quantity: nextQuantity })
        .where(eq(cartItem.id, existing.id));
      resultItemId = existing.id;
    } else {
      const [inserted] = await db
        .insert(cartItem)
        .values({
          cartId: userCart.id,
          productVariantId: variant.id,
          size: parsed.data.size,
          quantity: parsed.data.quantity,
          price: variant.price,
        })
        .returning({ id: cartItem.id });
      resultItemId = inserted.id;
    }

    revalidateCart();
    return { success: true, itemId: resultItemId };
  } catch (error) {
    console.error("addToCart error:", error);
    return { success: false, error: "Failed to add item to cart" };
  }
}

export async function updateCartItemQuantity(
  cartItemId: string,
  quantity: number,
): Promise<ActionResult> {
  const parsed = updateCartItemQuantitySchema.safeParse({ cartItemId, quantity });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid quantity",
    };
  }

  try {
    const userId = await getAuthUserId();
    if (!userId) {
      return { success: false, error: "Please sign in to update your cart." };
    }

    const userCart = await getUserCart(userId);
    if (!userCart) return { success: false, error: "Cart not found" };

    const [item] = await db
      .select({
        id: cartItem.id,
        stock: productVariant.stock,
      })
      .from(cartItem)
      .innerJoin(productVariant, eq(cartItem.productVariantId, productVariant.id))
      .where(
        and(
          eq(cartItem.id, parsed.data.cartItemId),
          eq(cartItem.cartId, userCart.id),
        ),
      )
      .limit(1);

    if (!item) return { success: false, error: "Item not found in cart" };

    if (parsed.data.quantity > item.stock) {
      return {
        success: false,
        error: `Only ${item.stock} item(s) available in stock`,
      };
    }

    await db
      .update(cartItem)
      .set({ quantity: parsed.data.quantity })
      .where(eq(cartItem.id, parsed.data.cartItemId));

    revalidateCart();
    return { success: true };
  } catch (error) {
    console.error("updateCartItemQuantity error:", error);
    return { success: false, error: "Failed to update item quantity" };
  }
}

export async function removeCartItem(cartItemId: string): Promise<ActionResult> {
  const parsed = cartItemIdSchema.safeParse(cartItemId);
  if (!parsed.success) {
    return { success: false, error: "Invalid cart item ID" };
  }

  try {
    const userId = await getAuthUserId();
    if (!userId) {
      return { success: false, error: "Please sign in to modify your cart." };
    }

    const userCart = await getUserCart(userId);
    if (!userCart) return { success: false, error: "Cart not found" };

    await db
      .delete(cartItem)
      .where(
        and(
          eq(cartItem.id, parsed.data),
          eq(cartItem.cartId, userCart.id),
        ),
      );

    revalidateCart();
    return { success: true };
  } catch (error) {
    console.error("removeCartItem error:", error);
    return { success: false, error: "Failed to remove cart item" };
  }
}

export async function clearCart(): Promise<ActionResult> {
  try {
    const userId = await getAuthUserId();
    if (!userId) return { success: false, error: "Please sign in." };

    const userCart = await getUserCart(userId);
    if (!userCart) return { success: true };

    await db.delete(cartItem).where(eq(cartItem.cartId, userCart.id));
    revalidateCart();
    return { success: true };
  } catch (error) {
    console.error("clearCart error:", error);
    return { success: false, error: "Failed to clear cart" };
  }
}

export async function applyCoupon(code: string): Promise<ActionResult> {
  const parsed = applyCouponSchema.safeParse({ code });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid coupon code",
    };
  }

  try {
    const userId = await getAuthUserId();
    if (!userId) {
      return { success: false, error: "Please sign in to apply coupon." };
    }

    const now = new Date();
    const [couponRecord] = await db
      .select()
      .from(coupon)
      .where(
        and(
          eq(coupon.code, parsed.data.code),
          eq(coupon.isActive, true),
          lte(coupon.validFrom, now),
          gte(coupon.validUntil, now),
        ),
      )
      .limit(1);

    if (!couponRecord) {
      return { success: false, error: "Invalid or expired coupon code" };
    }

    if (couponRecord.usedCount >= couponRecord.usageLimit) {
      return { success: false, error: "This coupon has reached its usage limit" };
    }

    const userUsages = await db
      .select({ id: couponUsage.id })
      .from(couponUsage)
      .where(
        and(
          eq(couponUsage.couponId, couponRecord.id),
          eq(couponUsage.userId, userId),
        ),
      );

    if (userUsages.length >= couponRecord.perUserLimit) {
      return {
        success: false,
        error: "You have already used this coupon the maximum allowed times",
      };
    }

    await db
      .update(cart)
      .set({ couponCode: couponRecord.code })
      .where(eq(cart.userId, userId));

    revalidateCart();
    return { success: true };
  } catch (error) {
    console.error("applyCoupon error:", error);
    return { success: false, error: "Failed to apply coupon" };
  }
}

export async function removeCoupon(): Promise<ActionResult> {
  try {
    const userId = await getAuthUserId();
    if (!userId) return { success: false, error: "Please sign in." };

    await db
      .update(cart)
      .set({ couponCode: null })
      .where(eq(cart.userId, userId));

    revalidateCart();
    return { success: true };
  } catch (error) {
    console.error("removeCoupon error:", error);
    return { success: false, error: "Failed to remove coupon" };
  }
}
