import { z } from "zod";

export const waitlistItemDtoSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  userName: z.string().nullable(),
  productName: z.string(),
  productId: z.string().uuid(),
  variantSize: z.string(),
  notified: z.boolean(),
  notifiedAt: z.date().nullable(),
  createdAt: z.date(),
});

export const waitlistStatsDtoSchema = z.object({
  total: z.number().int().min(0),
  pending: z.number().int().min(0),
  notified: z.number().int().min(0),
});

export type WaitlistItemDTO = z.infer<typeof waitlistItemDtoSchema>;
export type WaitlistStatsDTO = z.infer<typeof waitlistStatsDtoSchema>;

export function serializeWaitlistItems(data: unknown[]): WaitlistItemDTO[] {
  return data.map((item) => waitlistItemDtoSchema.parse(item));
}

export function serializeWaitlistStats(data: unknown): WaitlistStatsDTO {
  return waitlistStatsDtoSchema.parse(data);
}
