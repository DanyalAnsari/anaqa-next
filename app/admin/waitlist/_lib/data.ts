import "server-only";

import { db } from "@/database";
import { waitlist, product, user } from "@/database/schemas";
import { eq, desc, count, and } from "drizzle-orm";

export interface WaitlistItem {
  id: string;
  email: string;
  userName: string | null;
  productName: string;
  productId: string;
  variantSize: string;
  notified: boolean;
  notifiedAt: Date | null;
  createdAt: Date;
}

export interface WaitlistFilters {
  status?: "all" | "pending" | "notified";
  page?: number;
  pageSize?: number;
}

export async function getWaitlist(filters: WaitlistFilters = {}) {
  const { status = "all", page = 1, pageSize = 20 } = filters;
  const conditions = [];
  if (status === "pending") conditions.push(eq(waitlist.notified, false));
  if (status === "notified") conditions.push(eq(waitlist.notified, true));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const [{ total }] = await db
    .select({ total: count() })
    .from(waitlist)
    .where(whereClause);
  const items = await db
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
  return {
    items: items.map((item) => ({
      ...item,
      productName: item.productName ?? "Unknown",
    })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}
export async function getWaitlistStats() {
  const [stats] = await db
    .select({
      total: count(),
      pending: db.$count(waitlist, eq(waitlist.notified, false)),
      notified: db.$count(waitlist, eq(waitlist.notified, true)),
    })
    .from(waitlist);

  return {
    total: stats.total,
    pending: Number(stats.pending),
    notified: Number(stats.notified),
  };
}
