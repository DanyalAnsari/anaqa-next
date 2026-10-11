import { createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { coupon } from "@/database/schemas";

export const couponSelectSchema = createSelectSchema(coupon);

export const couponItemDtoSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1),
  description: z.string().nullable(),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().min(0),
  minimumPurchase: z.number().nullable(),
  maximumDiscount: z.number().nullable(),
  usageLimit: z.number().int().min(0),
  usedCount: z.number().int().min(0),
  perUserLimit: z.number().int().min(1),
  validFrom: z.date(),
  validUntil: z.date(),
  isActive: z.boolean(),
  createdAt: z.date(),
});

export const couponUsageItemDtoSchema = z.object({
  id: z.string().uuid(),
  userName: z.string(),
  userEmail: z.string(),
  usedAt: z.date(),
});

export type CouponItemDTO = z.infer<typeof couponItemDtoSchema>;
export type CouponUsageItemDTO = z.infer<typeof couponUsageItemDtoSchema>;

export function serializeCouponItems(data: unknown[]): CouponItemDTO[] {
  return data.map((item) => couponItemDtoSchema.parse(item));
}

export function serializeCouponUsages(data: unknown[]): CouponUsageItemDTO[] {
  return data.map((item) => couponUsageItemDtoSchema.parse(item));
}
