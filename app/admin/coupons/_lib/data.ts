import "server-only";

import { db } from "@/database";
import { coupon, couponUsage, user } from "@/database/schemas";
import { eq, desc, count, ilike, and, gte, lte } from "drizzle-orm";
import { couponSelectSchema } from "@/lib/validations/select";

export interface CouponItem {
  id: string;
  code: string;
  description: string | null;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minimumPurchase: number | null;
  maximumDiscount: number | null;
  usageLimit: number;
  usedCount: number;
  perUserLimit: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  createdAt: Date;
}

export interface CouponUsageItem {
  id: string;
  userName: string;
  userEmail: string;
  usedAt: Date;
}

export interface CouponsFilters {
  search?: string;
  status?: "all" | "active" | "inactive" | "expired";
  page?: number;
  pageSize?: number;
}

export async function getCoupons(filters: CouponsFilters = {}) {
  const { search = "", status = "all", page = 1, pageSize = 10 } = filters;

  const conditions = [];
  if (search) conditions.push(ilike(coupon.code, `%${search}%`));
  if (status === "active")
    conditions.push(
      eq(coupon.isActive, true),
      gte(coupon.validUntil, new Date()),
    );
  if (status === "inactive") conditions.push(eq(coupon.isActive, false));
  if (status === "expired") conditions.push(lte(coupon.validUntil, new Date()));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [{ total }] = await db
    .select({ total: count() })
    .from(coupon)
    .where(whereClause);

  const coupons = await db
    .select()
    .from(coupon)
    .where(whereClause)
    .orderBy(desc(coupon.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return {
    coupons: coupons.map((c) => ({
      id: c.id,
      code: c.code,
      description: c.description,
      discountType: c.discountType,
      discountValue: Number(c.discountValue),
      minimumPurchase: c.minimumPurchase ? Number(c.minimumPurchase) : null,
      maximumDiscount: c.maximumDiscount ? Number(c.maximumDiscount) : null,
      usageLimit: c.usageLimit,
      usedCount: c.usedCount,
      perUserLimit: c.perUserLimit,
      validFrom: c.validFrom,
      validUntil: c.validUntil,
      isActive: c.isActive,
      createdAt: c.createdAt,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getCouponById(id: string) {
  const [row] = await db
    .select()
    .from(coupon)
    .where(eq(coupon.id, id))
    .limit(1);
  return row ? couponSelectSchema.parse(row) : null;
}

export async function getCouponUsage(
  couponId: string,
): Promise<CouponUsageItem[]> {
  const usages = await db
    .select({
      id: couponUsage.id,
      userName: user.name,
      userEmail: user.email,
      usedAt: couponUsage.usedAt,
    })
    .from(couponUsage)
    .leftJoin(user, eq(user.id, couponUsage.userId))
    .where(eq(couponUsage.couponId, couponId))
    .orderBy(desc(couponUsage.usedAt));
  return usages.map((item) => ({
    id: item.id,
    userName: item.userName ?? "Unknown",
    userEmail: item.userEmail ?? "",
    usedAt: item.usedAt,
  }));
}
