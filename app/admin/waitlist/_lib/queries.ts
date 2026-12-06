import "server-only";

import { db } from "@/database";
import { waitlist, product, user } from "@/database/schemas";
import { eq, desc, count, and } from "drizzle-orm";
import {
  parsePage,
  parsePageSize,
  parseEnumFilter,
} from "@/lib/validations/common";
import {
  serializeWaitlistItems,
  serializeWaitlistStats,
  type WaitlistItemDTO,
  type WaitlistStatsDTO,
} from "./dto";

export interface WaitlistFilters {
  status?: "all" | "pending" | "notified";
  page?: number;
  pageSize?: number;
}

export async function getWaitlist(filters: WaitlistFilters = {}): Promise<{
  items: WaitlistItemDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const status = parseEnumFilter(
    filters.status,
    ["all", "pending", "notified"] as const,
    "all",
  );
  const page = parsePage(filters.page, 1);
  const pageSize = parsePageSize(filters.pageSize, 20);
  const conditions = [];
  if (status === "pending") conditions.push(eq(waitlist.notified, false));
  if (status === "notified") conditions.push(eq(waitlist.notified, true));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [{ total }] = await db
    .select({ total: count() })
    .from(waitlist)
    .where(whereClause);

  const rawItems = await db
    .select({
      id: waitlist.id,
      email: waitlist.email,
      userName: user.name,
      productName: product.name,
      productId: waitlist.productId,
      variantSize: waitlist.variantSize,
      notified: waitlist.notified,
      notifiedAt: waitlist.notifiedAt,
      createdAt: waitlist.createdAt,
    })
    .from(waitlist)
    .innerJoin(product, eq(product.id, waitlist.productId))
    .leftJoin(user, eq(user.id, waitlist.userId))
    .where(whereClause)
    .orderBy(desc(waitlist.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const formattedItems = rawItems.map((item) => ({
    ...item,
    productName: item.productName ?? "Unknown",
  }));

  return {
    items: serializeWaitlistItems(formattedItems),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getWaitlistStats(): Promise<WaitlistStatsDTO> {
  const [stats] = await db
    .select({
      total: count(),
      pending: db.$count(waitlist, eq(waitlist.notified, false)),
      notified: db.$count(waitlist, eq(waitlist.notified, true)),
    })
    .from(waitlist);

  return serializeWaitlistStats({
    total: stats?.total ?? 0,
    pending: Number(stats?.pending ?? 0),
    notified: Number(stats?.notified ?? 0),
  });
}
