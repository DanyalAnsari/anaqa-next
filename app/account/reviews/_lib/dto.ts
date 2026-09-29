import { createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { review } from "@/database/schemas";

export const baseReviewDtoSchema = createSelectSchema(review);

export const userReviewDtoSchema = baseReviewDtoSchema.extend({
  productName: z.string(),
  productSlug: z.string(),
  productPrice: z.coerce.number(),
  productIsActive: z.boolean(),
  imageUrl: z.string().nullable().optional().default(null),
  imageAlt: z.string().optional().default(""),
});

export type UserReviewDTO = z.infer<typeof userReviewDtoSchema>;

export const userReviewListDtoSchema = z.array(userReviewDtoSchema);

export function serializeReviews(data: unknown[]): UserReviewDTO[] {
  return userReviewListDtoSchema.parse(data);
}

export function serializeReview(data: unknown): UserReviewDTO {
  return userReviewDtoSchema.parse(data);
}
