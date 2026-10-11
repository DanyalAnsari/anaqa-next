import "server-only";

import { db } from "@/database";
import { newsletter } from "@/database/schemas";
import { eq, desc, count, ilike, and } from "drizzle-orm";
import {
  serializeSubscriberItems,
  serializeSubscriberStats,
  type SubscriberItemDTO,
  type SubscriberStatsDTO,
} from "./dto";

export interface SubscribersFilters {
  search?: string;
  status?: "all" | "active" | "unsubscribed";
  page?: number;
  pageSize?: number;
}

export async function getSubscribers(filters: SubscribersFilters = {}): Promise<{
  subscribers: SubscriberItemDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const { search = "", status = "all", page = 1, pageSize = 20 } = filters;

  const conditions = [];
  if (search) conditions.push(ilike(newsletter.email, `%${search}%`));
  if (status === "active") conditions.push(eq(newsletter.isActive, true));
  if (status === "unsubscribed")
    conditions.push(eq(newsletter.isActive, false));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [{ total }] = await db
    .select({ total: count() })
    .from(newsletter)
    .where(whereClause);

  const rawSubscribers = await db
    .select()
    .from(newsletter)
    .where(whereClause)
    .orderBy(desc(newsletter.subscribedAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return {
    subscribers: serializeSubscriberItems(rawSubscribers),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getSubscriberStats(): Promise<SubscriberStatsDTO> {
  const [stats] = await db
    .select({
      total: count(),
      active: db.$count(newsletter, eq(newsletter.isActive, true)),
    })
    .from(newsletter);

  const totalCount = stats?.total ?? 0;
  const activeCount = Number(stats?.active ?? 0);

  return serializeSubscriberStats({
    total: totalCount,
    active: activeCount,
    unsubscribed: Math.max(0, totalCount - activeCount),
  });
}
