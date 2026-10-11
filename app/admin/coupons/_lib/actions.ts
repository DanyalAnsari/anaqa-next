"use server";

import { db } from "@/database";
import { coupon } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";
import { revalidateCouponSurfaces } from "@/lib/cache/revalidate";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import { couponMutationSchema, type CouponInput } from "./validations";
import type { ActionResult } from "@/types";

function revalidateCoupons() {
  revalidatePath("/admin/coupons");
  revalidatePath("/admin");
  revalidateCouponSurfaces();
}

export async function createCoupon(
  input: CouponInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const parsed = couponMutationSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid coupon data",
      );
    }
    const data = parsed.data;

    const [created] = await db
      .insert(coupon)
      .values({
        code: data.code,
        description: data.description ?? null,
        discountType: data.discountType,
        discountValue: data.discountValue.toString(),
        minimumPurchase: data.minimumPurchase?.toString() ?? null,
        maximumDiscount: data.maximumDiscount?.toString() ?? null,
        usageLimit: data.usageLimit,
        perUserLimit: data.perUserLimit,
        validFrom: data.validFrom,
        validUntil: data.validUntil,
        isActive: data.isActive,
      })
      .returning({ id: coupon.id });

    if (!created) {
      throw new Error("Failed to create coupon");
    }

    revalidateCoupons();
    return { success: true, data: { id: created.id } };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create coupon",
    };
  }
}

export async function updateCoupon(
  id: string,
  input: CouponInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid coupon ID");

    const parsed = couponMutationSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid coupon data",
      );
    }
    const data = parsed.data;

    const [updated] = await db
      .update(coupon)
      .set({
        code: data.code,
        description: data.description ?? null,
        discountType: data.discountType,
        discountValue: data.discountValue.toString(),
        minimumPurchase: data.minimumPurchase?.toString() ?? null,
        maximumDiscount: data.maximumDiscount?.toString() ?? null,
        usageLimit: data.usageLimit,
        perUserLimit: data.perUserLimit,
        validFrom: data.validFrom,
        validUntil: data.validUntil,
        isActive: data.isActive,
        updatedAt: new Date(),
      })
      .where(eq(coupon.id, validId.data))
      .returning({ id: coupon.id });

    if (!updated) {
      throw new NotFoundError("Coupon", validId.data);
    }

    revalidateCoupons();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update coupon",
    };
  }
}

export async function toggleCouponActive(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid coupon ID");

    await db
      .update(coupon)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(coupon.id, validId.data));

    revalidateCoupons();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update coupon",
    };
  }
}

export async function deleteCoupon(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const validId = uuidSchema.safeParse(id);
    if (!validId.success) throw new ValidationError("Invalid coupon ID");

    await db.delete(coupon).where(eq(coupon.id, validId.data));

    revalidateCoupons();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete coupon" };
  }
}
