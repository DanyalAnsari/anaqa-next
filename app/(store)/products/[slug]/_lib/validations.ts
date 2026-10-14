import { z } from "zod";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { review, waitlist, wishlist } from "@/database/schemas";
import { sizeEnum } from "@/database/schemas/enums";
import { uuidSchema } from "@/lib/validations/common";

export const selectWishlistSchema = createSelectSchema(wishlist);
export const selectWaitlistSchema = createSelectSchema(waitlist);
export const selectReviewSchema = createSelectSchema(review);

export const wishlistMutationSchema = z.object({
  productId: uuidSchema,
});

export type WishlistInput = z.infer<typeof wishlistMutationSchema>;

export const waitlistMutationSchema = z.object({
  productId: uuidSchema,
  variantSize: z.enum(sizeEnum.enumValues),
});

export type WaitlistInput = z.infer<typeof waitlistMutationSchema>;

export const reviewMutationSchema = createInsertSchema(review, {
  productId: uuidSchema,
  rating: z.coerce.number().int().min(1, "Rating must be at least 1").max(5, "Rating cannot exceed 5"),
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(100, "Title is too long"),
  comment: z.string().trim().min(10, "Comment must be at least 10 characters").max(1000, "Comment cannot exceed 1000 characters"),
}).pick({
  productId: true,
  rating: true,
  title: true,
  comment: true,
});

export type ReviewInput = z.infer<typeof reviewMutationSchema>;
