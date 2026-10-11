"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import {
  review,
  wishlist,
  waitlist,
  orderItem,
  shopOrder,
  productVariant,
} from "@/database/schemas";
import { getServerSession } from "@/lib/auth/server";
import { z } from "zod";
import { uuidSchema } from "@/lib/validations/common";

import { sizeEnum } from "@/database/schemas/enums";

const wishlistMutationSchema = z.object({
  productId: uuidSchema,
});

const waitlistMutationSchema = z.object({
  productId: uuidSchema,
  variantSize: z.enum(sizeEnum.enumValues),
});

const reviewMutationSchema = z.object({
  productId: uuidSchema,
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(100),
  comment: z.string().trim().min(10).max(1_000),
});

type ActionResult = { success: true } | { success: false; error: string };

export async function addToWishlist(productId: string): Promise<ActionResult> {
  const parsed = wishlistMutationSchema.safeParse({ productId });
  if (!parsed.success) return { success: false, error: "Invalid product" };
  try {
    const session = await getServerSession();
    if (!session?.user?.id)
      return { success: false, error: "Please sign in to add to wishlist." };
    const [existing] = await db
      .select({ userId: wishlist.userId })
      .from(wishlist)
      .where(
        and(
          eq(wishlist.userId, session.user.id),
          eq(wishlist.productId, parsed.data.productId),
        ),
      )
      .limit(1);
    if (existing) return { success: false, error: "Already in your wishlist" };
    await db
      .insert(wishlist)
      .values({ userId: session.user.id, productId: parsed.data.productId });
    revalidatePath("/account/wishlist");
    return { success: true };
  } catch (error) {
    console.error("Add to wishlist error:", error);
    return { success: false, error: "Failed to add to wishlist" };
  }
}

export async function joinWaitlist(
  productId: string,
  size: string,
): Promise<ActionResult> {
  const parsed = waitlistMutationSchema.safeParse({
    productId,
    variantSize: size,
  });
  if (!parsed.success)
    return { success: false, error: "Invalid waitlist item" };
  try {
    const session = await getServerSession();
    if (!session?.user?.id)
      return { success: false, error: "Please sign in to join the waitlist." };
    const [existing] = await db
      .select({ id: waitlist.id })
      .from(waitlist)
      .where(
        and(
          eq(waitlist.email, session.user.email),
          eq(waitlist.productId, parsed.data.productId),
          eq(waitlist.variantSize, parsed.data.variantSize),
        ),
      )
      .limit(1);
    if (existing)
      return { success: false, error: "You're already on the waitlist" };
    await db.insert(waitlist).values({
      email: session.user.email,
      userId: session.user.id,
      productId: parsed.data.productId,
      variantSize: parsed.data.variantSize,
    });
    revalidatePath("/account/waitlist");
    return { success: true };
  } catch (error) {
    console.error("Join waitlist error:", error);
    return { success: false, error: "Failed to join waitlist" };
  }
}

export async function submitReview(
  productId: string,
  input: { rating: number; title: string; comment: string },
): Promise<ActionResult> {
  const parsed = reviewMutationSchema.safeParse({ productId, ...input });
  if (!parsed.success) return { success: false, error: "Invalid review" };
  try {
    const session = await getServerSession();
    if (!session?.user?.id)
      return { success: false, error: "Please sign in to submit a review." };
    const [existing] = await db
      .select({ id: review.id })
      .from(review)
      .where(
        and(
          eq(review.userId, session.user.id),
          eq(review.productId, parsed.data.productId),
        ),
      )
      .limit(1);
    if (existing)
      return { success: false, error: "You've already reviewed this product." };
    const [purchase] = await db
      .select({ id: orderItem.id })
      .from(orderItem)
      .innerJoin(shopOrder, eq(orderItem.orderId, shopOrder.id))
      .innerJoin(
        productVariant,
        eq(orderItem.productVariantId, productVariant.id),
      )
      .where(
        and(
          eq(shopOrder.userId, session.user.id),
          eq(productVariant.productId, parsed.data.productId),
          eq(shopOrder.status, "delivered"),
        ),
      )
      .limit(1);
    await db.insert(review).values({
      userId: session.user.id,
      productId: parsed.data.productId,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      isVerifiedPurchase: Boolean(purchase),
      isApproved: false,
    });
    revalidatePath("/products/[slug]", "page");
    revalidatePath("/account/reviews");
    return { success: true };
  } catch (error) {
    console.error("Submit review error:", error);
    return { success: false, error: "Failed to submit review" };
  }
}
