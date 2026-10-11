import { z } from "zod";

export const subscriberItemDtoSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  isActive: z.boolean(),
  subscribedAt: z.date(),
  unsubscribedAt: z.date().nullable(),
});

export const subscriberStatsDtoSchema = z.object({
  total: z.number().int().min(0),
  active: z.number().int().min(0),
  unsubscribed: z.number().int().min(0),
});

export type SubscriberItemDTO = z.infer<typeof subscriberItemDtoSchema>;
export type SubscriberStatsDTO = z.infer<typeof subscriberStatsDtoSchema>;

export function serializeSubscriberItems(data: unknown[]): SubscriberItemDTO[] {
  return data.map((item) => subscriberItemDtoSchema.parse(item));
}

export function serializeSubscriberStats(data: unknown): SubscriberStatsDTO {
  return subscriberStatsDtoSchema.parse(data);
}
