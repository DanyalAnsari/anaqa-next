import { z } from "zod";

export const reviewItemDtoSchema = z.object({
  id: z.string().uuid(),
  userName: z.string(),
  userEmail: z.string(),
  productName: z.string(),
  productId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  comment: z.string(),
  isVerifiedPurchase: z.boolean(),
  isApproved: z.boolean(),
  createdAt: z.date(),
});

export const reviewStatsDtoSchema = z.object({
  total: z.number().int().min(0),
  pending: z.number().int().min(0),
  approved: z.number().int().min(0),
});

export type ReviewItemDTO = z.infer<typeof reviewItemDtoSchema>;
export type ReviewStatsDTO = z.infer<typeof reviewStatsDtoSchema>;

export function serializeReviewItems(data: unknown[]): ReviewItemDTO[] {
  return data.map((item) => reviewItemDtoSchema.parse(item));
}

export function serializeReviewStats(data: unknown): ReviewStatsDTO {
  return reviewStatsDtoSchema.parse(data);
}
