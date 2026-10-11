import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { coupon } from "@/database/schemas";

export const couponMutationSchema = createInsertSchema(coupon, {
  code: z
    .string()
    .trim()
    .min(3, "Code must be at least 3 characters")
    .transform((value) => value.toUpperCase()),
  description: z.string().trim().max(2_000).optional(),
  discountType: z.enum(["percentage", "fixed"]).default("percentage"),
  discountValue: z.coerce.number().min(0, "Discount value cannot be negative"),
  minimumPurchase: z.coerce.number().min(0).optional(),
  maximumDiscount: z.coerce.number().min(0).optional(),
  usageLimit: z.coerce.number().int().min(1, "Usage limit must be at least 1"),
  perUserLimit: z.coerce.number().int().min(1, "Per user limit must be at least 1").default(1),
  validFrom: z.coerce.date(),
  validUntil: z.coerce.date(),
  isActive: z.boolean().default(true),
}).pick({
  code: true,
  description: true,
  discountType: true,
  discountValue: true,
  minimumPurchase: true,
  maximumDiscount: true,
  usageLimit: true,
  perUserLimit: true,
  validFrom: true,
  validUntil: true,
  isActive: true,
});

export type CouponInput = z.input<typeof couponMutationSchema>;
export type CouponOutput = z.output<typeof couponMutationSchema>;
