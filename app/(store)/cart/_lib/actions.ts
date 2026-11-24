"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import {
  cart,
  cartItem,
  product,
  productVariant,
} from "@/database/schemas";
import { verifySession } from "@/lib/auth/dal";
import {
  addToCartSchema,
  updateCartItemQuantitySchema,
  cartItemIdSchema,
  applyCouponSchema,
  syncCartSchema,
  type SyncCartInput,
} from "./validations";
import { getCartData } from "./queries";
import type { CartDTO } from "./dto";
import type { ActionResult } from "@/types";
import { couponTermsSchema, type CouponTerms } from "@/lib/coupons/discount";
import { getUsableCoupon } from "@/lib/coupons/validate";
import { formatPrice } from "@/lib/utils";
import {
  isAppError,
  ValidationError,
  UnauthorizedError,
  NotFoundError,
} from "@/lib/errors";

async function getAuthUserId() {
  const { userId } = await verifySession();
  return userId ?? undefined;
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
  productIdOrVariantId: string,
  sizeOrQuantity: string | number,
  quantityParam?: number,
): Promise<CartActionResult> {
  try {
    const isVariantFirst = typeof sizeOrQuantity === "number";
    const variantId = isVariantFirst ? productIdOrVariantId : undefined;
    const productId = !isVariantFirst ? productIdOrVariantId : undefined;
    const size =
      !isVariantFirst && typeof sizeOrQuantity === "string"
        ? sizeOrQuantity
        : undefined;
    const quantity = isVariantFirst ? sizeOrQuantity : (quantityParam ?? 1);

    const parsed = addToCartSchema.safeParse({ variantId, productId, size, quantity });
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid cart item input",
      );
    }

    const userId = await getAuthUserId();
    if (!userId) {
      throw new UnauthorizedError("Please sign in to add items to your cart.");
    }

    const whereClause = parsed.data.variantId
      ? and(eq(productVariant.id, parsed.data.variantId), eq(product.isActive, true))
      : and(
          eq(productVariant.productId, parsed.data.productId!),
          eq(productVariant.size, parsed.data.size!),
          eq(product.isActive, true),
        );

    const [variant] = await db
      .select({
        id: productVariant.id,
        size: productVariant.size,
        price: product.price,
        stock: productVariant.stock,
      })
      .from(productVariant)
      .innerJoin(product, eq(productVariant.productId, product.id))
      .where(whereClause)
      .limit(1);

    if (!variant) {
      throw new NotFoundError("Product variant");
    }

    await db
      .insert(cart)
      .values({ userId })
      .onConflictDoNothing({ target: cart.userId });

    const userCart = await getUserCart(userId);
    if (!userCart) {
      throw new NotFoundError("Cart");
    }

    const [existing] = await db
      .select({ id: cartItem.id, quantity: cartItem.quantity })
      .from(cartItem)
      .where(
        and(
          eq(cartItem.cartId, userCart.id),
          eq(cartItem.productVariantId, variant.id),
        ),
      )
      .limit(1);

    const nextQuantity = (existing?.quantity ?? 0) + parsed.data.quantity;
    if (nextQuantity > variant.stock) {
      throw new ValidationError(
        `Only ${variant.stock} item(s) currently available in stock`,
      );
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
          size: variant.size,
          quantity: parsed.data.quantity,
          price: variant.price,
        })
        .returning({ id: cartItem.id });
      resultItemId = inserted.id;
    }

    revalidateCart();
    return { success: true, itemId: resultItemId };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("addToCart error:", error);
    return { success: false, error: "Failed to add item to cart" };
  }
}

export async function updateCartItemQuantity(
  cartItemId: string,
  quantity: number,
): Promise<ActionResult> {
  try {
    const parsed = updateCartItemQuantitySchema.safeParse({ cartItemId, quantity });
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid quantity",
      );
    }

    const userId = await getAuthUserId();
    if (!userId) {
      throw new UnauthorizedError("Please sign in to update your cart.");
    }

    const userCart = await getUserCart(userId);
    if (!userCart) throw new NotFoundError("Cart");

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

    if (!item) throw new NotFoundError("Cart item");

    if (parsed.data.quantity > item.stock) {
      throw new ValidationError(`Only ${item.stock} item(s) available in stock`);
    }

    await db
      .update(cartItem)
      .set({ quantity: parsed.data.quantity })
      .where(eq(cartItem.id, parsed.data.cartItemId));

    revalidateCart();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("updateCartItemQuantity error:", error);
    return { success: false, error: "Failed to update item quantity" };
  }
}

export async function removeCartItem(cartItemId: string): Promise<ActionResult> {
  try {
    const parsed = cartItemIdSchema.safeParse(cartItemId);
    if (!parsed.success) {
      throw new ValidationError("Invalid cart item ID");
    }

    const userId = await getAuthUserId();
    if (!userId) {
      throw new UnauthorizedError("Please sign in to modify your cart.");
    }

    const userCart = await getUserCart(userId);
    if (!userCart) throw new NotFoundError("Cart");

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
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("removeCartItem error:", error);
    return { success: false, error: "Failed to remove cart item" };
  }
}

export async function clearCart(): Promise<ActionResult> {
  try {
    const userId = await getAuthUserId();
    if (!userId) throw new UnauthorizedError("Please sign in.");

    const userCart = await getUserCart(userId);
    if (!userCart) return { success: true };

    await db.delete(cartItem).where(eq(cartItem.cartId, userCart.id));
    await db
      .update(cart)
      .set({ couponCode: null })
      .where(eq(cart.id, userCart.id));
    revalidateCart();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("clearCart error:", error);
    return { success: false, error: "Failed to clear cart" };
  }
}

export async function applyCoupon(
  code: string,
): Promise<ActionResult<CouponTerms>> {
  try {
    const parsed = applyCouponSchema.safeParse({ code });
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid coupon code",
      );
    }

    const userId = await getAuthUserId();
    if (!userId) {
      throw new UnauthorizedError("Sign in to use a coupon");
    }

    const coupon = await getUsableCoupon(db, {
      code: parsed.data.code,
      userId,
    });
    const terms = couponTermsSchema.parse(coupon);

    const items = await db
      .select({ price: product.price, quantity: cartItem.quantity })
      .from(cartItem)
      .innerJoin(cart, eq(cartItem.cartId, cart.id))
      .innerJoin(
        productVariant,
        eq(cartItem.productVariantId, productVariant.id),
      )
      .innerJoin(product, eq(productVariant.productId, product.id))
      .where(eq(cart.userId, userId));
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0,
    );
    if (subtotal < terms.minimumPurchase) {
      throw new ValidationError(
        `This coupon needs a minimum purchase of ${formatPrice(terms.minimumPurchase)}`,
      );
    }

    const [updated] = await db
      .update(cart)
      .set({ couponCode: coupon.code })
      .where(eq(cart.userId, userId))
      .returning({ id: cart.id });
    if (!updated) throw new NotFoundError("Cart");

    revalidateCart();
    return { success: true, data: terms };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("applyCoupon error:", error);
    return { success: false, error: "Failed to apply coupon" };
  }
}

export async function removeCoupon(): Promise<ActionResult> {
  try {
    const userId = await getAuthUserId();
    if (!userId) {
      throw new UnauthorizedError("Please sign in.");
    }

    await db
      .update(cart)
      .set({ couponCode: null })
      .where(eq(cart.userId, userId));

    revalidateCart();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("removeCoupon error:", error);
    return { success: false, error: "Failed to remove coupon" };
  }
}

export async function syncLocalCartToDb(
  items: SyncCartInput["items"],
): Promise<ActionResult<CartDTO>> {
  try {
    const parsed = syncCartSchema.safeParse({ items });
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid sync items",
      );
    }

    const userId = await getAuthUserId();
    if (!userId) {
      throw new UnauthorizedError("Please sign in to sync cart.");
    }

    await db
      .insert(cart)
      .values({ userId })
      .onConflictDoNothing({ target: cart.userId });

    const userCart = await getUserCart(userId);
    if (!userCart) {
      throw new NotFoundError("Cart");
    }

    if (parsed.data.items.length > 0) {
      for (const item of parsed.data.items) {
        const whereClause = item.variantId
          ? and(eq(productVariant.id, item.variantId), eq(product.isActive, true))
          : and(
              eq(productVariant.productId, item.productId!),
              eq(productVariant.size, item.size!),
              eq(product.isActive, true),
            );

        const [variant] = await db
          .select({
            id: productVariant.id,
            size: productVariant.size,
            price: product.price,
            stock: productVariant.stock,
          })
          .from(productVariant)
          .innerJoin(product, eq(productVariant.productId, product.id))
          .where(whereClause)
          .limit(1);

        if (!variant || variant.stock <= 0) continue;

        const [existing] = await db
          .select({ id: cartItem.id, quantity: cartItem.quantity })
          .from(cartItem)
          .where(
            and(
              eq(cartItem.cartId, userCart.id),
              eq(cartItem.productVariantId, variant.id),
            ),
          )
          .limit(1);

        const targetQuantity = existing
          ? Math.max(existing.quantity, Math.min(item.quantity, variant.stock))
          : Math.min(item.quantity, variant.stock);

        if (existing) {
          await db
            .update(cartItem)
            .set({ quantity: targetQuantity })
            .where(eq(cartItem.id, existing.id));
        } else {
          await db.insert(cartItem).values({
            cartId: userCart.id,
            productVariantId: variant.id,
            size: variant.size,
            quantity: targetQuantity,
            price: variant.price,
          });
        }
      }
    }

    revalidateCart();
    const updatedCart = await getCartData(userId);
    return { success: true, data: updatedCart };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("syncLocalCartToDb error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to sync cart",
    };
  }
}
