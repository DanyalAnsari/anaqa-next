import { z } from "zod";

export const couponTermsSchema = z.object({
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.coerce.number(),
  minimumPurchase: z
    .union([z.string(), z.number()])
    .nullable()
    .transform((value) => Number(value ?? 0)),
  maximumDiscount: z
    .union([z.string(), z.number()])
    .nullable()
    .transform((value) => (value === null ? null : Number(value))),
});

/** The part of a coupon needed to calculate a discount. */
export type CouponTerms = z.infer<typeof couponTermsSchema>;

/** Returns 0 without a coupon or below its minimum purchase. */
export function calculateDiscount(
  coupon: CouponTerms | null | undefined,
  subtotal: number,
): number {
  if (!coupon || subtotal < coupon.minimumPurchase) return 0;

  const discount =
    coupon.discountType === "percentage"
      ? Math.min(
          (subtotal * coupon.discountValue) / 100,
          coupon.maximumDiscount ?? Infinity,
        )
      : coupon.discountValue;

  return Math.round(Math.min(discount, subtotal) * 100) / 100;
}
