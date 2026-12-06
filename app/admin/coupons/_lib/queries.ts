import "server-only";

import { db } from "@/database";
import { coupon, couponUsage, user } from "@/database/schemas";
import { eq, desc, count, ilike, and, gte, lte } from "drizzle-orm";
import {
  uuidSchema,
  parsePage,
  parsePageSize,
  parseEnumFilter,
} from "@/lib/validations/common";
import {
  couponSelectSchema,
  serializeCouponItems,
  serializeCouponUsages,
  type CouponItemDTO,
  type CouponUsageItemDTO,
} from "./dto";

export interface CouponsFilters {
  search?: string;
  status?: "all" | "active" | "inactive" | "expired";
  page?: number;
  pageSize?: number;
}

export async function getCoupons(filters: CouponsFilters = {}): Promise<{
  coupons: CouponItemDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const search = typeof filters.search === "string" ? filters.search.trim() : "";
  const status = parseEnumFilter(
    filters.status,
    ["all", "active", "inactive", "expired"] as const,
    "all",
  );
  const page = parsePage(filters.page, 1);
  const pageSize = parsePageSize(filters.pageSize, 10);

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

  const rows = await db
    .select()
    .from(coupon)
    .where(whereClause)
    .orderBy(desc(coupon.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const formattedRows = rows.map((c) => ({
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
  }));

  return {
    coupons: serializeCouponItems(formattedRows),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getCouponById(id: string) {
  if (!uuidSchema.safeParse(id).success) return null;

  const [row] = await db
    .select()
    .from(coupon)
    .where(eq(coupon.id, id))
    .limit(1);

  return row ? couponSelectSchema.parse(row) : null;
}

export async function getCouponUsage(
  couponId: string,
): Promise<CouponUsageItemDTO[]> {
  if (!uuidSchema.safeParse(couponId).success) return [];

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

  const formattedUsages = usages.map((item) => ({
    id: item.id,
    userName: item.userName ?? "Unknown",
    userEmail: item.userEmail ?? "",
    usedAt: item.usedAt,
  }));

  return serializeCouponUsages(formattedUsages);
}
