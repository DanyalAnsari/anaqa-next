"use server";

import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import { cart, cartItem, product, productVariant } from "@/database/schemas";
import { getServerSession } from "@/lib/auth/server";

type ActionResult =
  { success: true; itemId?: string } | { success: false; error: string };

const addToCartSchema = z.object({
  productId: z.string().uuid(),
  size: z.enum(["XS", "S", "M", "L", "XL", "XXL"]),
  quantity: z.number().int().min(1),
});

const cartItemIdSchema = z.string().uuid();
const quantitySchema = z.number().int().min(1);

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
}

export async function addToCart(
  productId: string,
  size: string,
  quantity: number,
): Promise<ActionResult> {
  const parsed = addToCartSchema.safeParse({ productId, size, quantity });
  if (!parsed.success) return { success: false, error: "Invalid cart item" };

  try {
    const userId = await getAuthUserId();
    if (!userId)
      return { success: false, error: "Please sign in to add items" };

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

    if (!variant) return { success: false, error: "Product is unavailable" };

    await db
      .insert(cart)
      .values({ userId })
      .onConflictDoNothing({ target: cart.userId });

    const userCart = await getUserCart(userId);
    if (!userCart) return { success: false, error: "Failed to create cart" };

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
      return { success: false, error: "Requested quantity is unavailable" };
    }

    if (existing) {
      await db
        .update(cartItem)
        .set({ quantity: nextQuantity })
        .where(eq(cartItem.id, existing.id));
      revalidateCart();
      return { success: true, itemId: existing.id };
    }

    const [newItem] = await db
      .insert(cartItem)
      .values({
        cartId: userCart.id,
        productVariantId: variant.id,
        size: parsed.data.size,
        quantity: parsed.data.quantity,
        price: variant.price,
      })
      .returning({ id: cartItem.id });

    revalidateCart();
    return { success: true, itemId: newItem.id };
  } catch (error) {
    console.error("Add to cart error:", error);
    return { success: false, error: "Failed to add item" };
  }
}

export async function updateCartItemQuantity(
  cartItemId: string,
  quantity: number,
): Promise<ActionResult> {
  if (
    !cartItemIdSchema.safeParse(cartItemId).success ||
    !quantitySchema.safeParse(quantity).success
  ) {
    return { success: false, error: "Invalid cart item" };
  }

  try {
    const userId = await getAuthUserId();
    if (!userId)
      return { success: false, error: "Please sign in to update items" };

    const [item] = await db
      .select({ id: cartItem.id, stock: productVariant.stock })
      .from(cartItem)
      .innerJoin(
        cart,
        and(eq(cart.id, cartItem.cartId), eq(cart.userId, userId)),
      )
      .innerJoin(
        productVariant,
        eq(productVariant.id, cartItem.productVariantId),
      )
      .innerJoin(product, eq(product.id, productVariant.productId))
      .where(and(eq(cartItem.id, cartItemId), eq(product.isActive, true)))
      .limit(1);

    if (!item) return { success: false, error: "Item is unavailable" };
    if (quantity > item.stock) {
      return { success: false, error: "Requested quantity is unavailable" };
    }

    await db.update(cartItem).set({ quantity }).where(eq(cartItem.id, item.id));
    revalidateCart();
    return { success: true };
  } catch (error) {
    console.error("Update cart item error:", error);
    return { success: false, error: "Failed to update item" };
  }
}

export async function removeCartItem(
  cartItemId: string,
): Promise<ActionResult> {
  if (!cartItemIdSchema.safeParse(cartItemId).success) {
    return { success: false, error: "Invalid cart item" };
  }

  try {
    const userId = await getAuthUserId();
    if (!userId)
      return { success: false, error: "Please sign in to remove items" };

    const [item] = await db
      .select({ id: cartItem.id })
      .from(cartItem)
      .innerJoin(
        cart,
        and(eq(cart.id, cartItem.cartId), eq(cart.userId, userId)),
      )
      .where(eq(cartItem.id, cartItemId))
      .limit(1);

    if (!item) return { success: false, error: "Item not found" };

    await db.delete(cartItem).where(eq(cartItem.id, item.id));
    revalidateCart();
    return { success: true };
  } catch (error) {
    console.error("Remove cart item error:", error);
    return { success: false, error: "Failed to remove item" };
  }
}

export async function clearCart(): Promise<ActionResult> {
  try {
    const userId = await getAuthUserId();
    if (!userId)
      return { success: false, error: "Please sign in to clear items" };

    const userCart = await getUserCart(userId);
    if (userCart) {
      await db.delete(cartItem).where(eq(cartItem.cartId, userCart.id));
    }

    revalidateCart();
    return { success: true };
  } catch (error) {
    console.error("Clear cart error:", error);
    return { success: false, error: "Failed to clear cart" };
  }
}
