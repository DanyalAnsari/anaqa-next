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
import { verifySession, getCurrentUser } from "@/lib/auth/dal";
import {
  wishlistMutationSchema,
  waitlistMutationSchema,
  reviewMutationSchema,
  type ReviewInput,
} from "./validations";
import type { ActionResult } from "@/types";
import {
  isAppError,
  ValidationError,
  UnauthorizedError,
  ConflictError,
} from "@/lib/errors";

export async function addToWishlist(productId: string): Promise<ActionResult> {
  try {
    const parsed = wishlistMutationSchema.safeParse({ productId });
    if (!parsed.success) {
      throw new ValidationError("Invalid product ID");
    }

    const { isAuth, userId } = await verifySession();
    if (!isAuth || !userId) {
      throw new UnauthorizedError("Please sign in to add to wishlist.");
    }

    const [existing] = await db
      .select({ userId: wishlist.userId })
      .from(wishlist)
      .where(
        and(
          eq(wishlist.userId, userId),
          eq(wishlist.productId, parsed.data.productId),
        ),
      )
      .limit(1);

    if (existing) {
      throw new ConflictError("Already in your wishlist");
    }

    await db
      .insert(wishlist)
      .values({ userId, productId: parsed.data.productId });

    revalidatePath("/account/wishlist");
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("Add to wishlist error:", error);
    return { success: false, error: "Failed to add to wishlist" };
  }
}

export async function joinWaitlist(
  productId: string,
  size: string,
): Promise<ActionResult> {
  try {
    const parsed = waitlistMutationSchema.safeParse({
      productId,
      variantSize: size,
    });

    if (!parsed.success) {
      throw new ValidationError("Invalid waitlist item");
    }

    const user = await getCurrentUser();
    if (!user?.id || !user?.email) {
      throw new UnauthorizedError("Please sign in to join the waitlist.");
    }

    const [existing] = await db
      .select({ id: waitlist.id })
      .from(waitlist)
      .where(
        and(
          eq(waitlist.email, user.email),
          eq(waitlist.productId, parsed.data.productId),
          eq(waitlist.variantSize, parsed.data.variantSize),
        ),
      )
      .limit(1);

    if (existing) {
      throw new ConflictError("You're already on the waitlist for this size");
    }

    await db.insert(waitlist).values({
      email: user.email,
      userId: user.id,
      productId: parsed.data.productId,
      variantSize: parsed.data.variantSize,
    });

    revalidatePath("/account/waitlist");
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("Join waitlist error:", error);
    return { success: false, error: "Failed to join waitlist" };
  }
}

export async function submitReview(
  productId: string,
  input: Omit<ReviewInput, "productId">,
): Promise<ActionResult> {
  try {
    const parsed = reviewMutationSchema.safeParse({ productId, ...input });
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid review content",
      );
    }

    const { isAuth, userId } = await verifySession();
    if (!isAuth || !userId) {
      throw new UnauthorizedError("Please sign in to submit a review.");
    }

    const [existing] = await db
      .select({ id: review.id })
      .from(review)
      .where(
        and(
          eq(review.userId, userId),
          eq(review.productId, parsed.data.productId),
        ),
      )
      .limit(1);

    if (existing) {
      throw new ConflictError("You've already reviewed this product.");
    }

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
          eq(shopOrder.userId, userId),
          eq(productVariant.productId, parsed.data.productId),
          eq(shopOrder.status, "delivered"),
        ),
      )
      .limit(1);

    await db.insert(review).values({
      userId,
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
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("Submit review error:", error);
    return { success: false, error: "Failed to submit review" };
  }
}
