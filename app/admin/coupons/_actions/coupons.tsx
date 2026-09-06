"use server";

import { db } from "@/database";
import { coupon } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { z } from "zod";
import { revalidateCouponSurfaces } from "@/lib/cache/revalidate";

import { couponMutationSchema } from "@/lib/validations/catalog";

type Result<T = void> =
  { success: true; data?: T } | { success: false; error: string };

export async function createCoupon(
  input: z.input<typeof couponMutationSchema>,
): Promise<Result<{ id: string }>> {
  try {
    await requireAdmin();
    const data = couponMutationSchema.parse(input);
    const [created] = await db
      .insert(coupon)
      .values({
        code: data.code,
        description: data.description || null,
        discountType: data.discountType,
        discountValue: data.discountValue.toString(),
        minimumPurchase: data.minimumPurchase?.toString() || null,
        maximumDiscount: data.maximumDiscount?.toString() || null,
        usageLimit: data.usageLimit,
        perUserLimit: data.perUserLimit,
        validFrom: data.validFrom,
        validUntil: data.validUntil,
        isActive: data.isActive,
      })
      .returning({ id: coupon.id });

    revalidatePath("/admin/coupons");
    revalidateCouponSurfaces();
    return { success: true, data: { id: created.id } };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to create coupon",
    };
  }
}

export async function updateCoupon(
  id: string,
  input: z.input<typeof couponMutationSchema>,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    const data = couponMutationSchema.parse(input);

    await db
      .update(coupon)
      .set({
        code: data.code,
        description: data.description || null,
        discountType: data.discountType,
        discountValue: data.discountValue.toString(),
        minimumPurchase: data.minimumPurchase?.toString() || null,
        maximumDiscount: data.maximumDiscount?.toString() || null,
        usageLimit: data.usageLimit,
        perUserLimit: data.perUserLimit,
        validFrom: data.validFrom,
        validUntil: data.validUntil,
        isActive: data.isActive,
        updatedAt: new Date(),
      })
      .where(eq(coupon.id, id));

    revalidatePath("/admin/coupons");
    revalidateCouponSurfaces();
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to update coupon",
    };
  }
}

export async function toggleCouponActive(
  id: string,
  isActive: boolean,
): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db
      .update(coupon)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(coupon.id, id));
    revalidatePath("/admin/coupons");
    revalidateCouponSurfaces();
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update coupon" };
  }
}

export async function deleteCoupon(id: string): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db.delete(coupon).where(eq(coupon.id, id));
    revalidatePath("/admin/coupons");
    revalidateCouponSurfaces();
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete coupon" };
  }
}
