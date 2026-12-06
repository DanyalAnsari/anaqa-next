import "server-only";

import { auth } from "@/lib/auth";
import { db } from "@/database";
import {
  user,
  shopOrder,
  address,
  review,
  wishlist,
  orderItem,
} from "@/database/schemas";
import { eq, sql, count, desc, asc, and, or, ilike, isNull, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth/server";
import {
  uuidSchema,
  parsePage,
  parsePageSize,
  parseEnumFilter,
} from "@/lib/validations/common";
import {
  serializeCustomerItems,
  serializeCustomerStats,
  serializeCustomerDetail,
  type CustomerItemDTO,
  type CustomerStatsDTO,
  type CustomerDetailDTO,
} from "./dto";

export interface CustomersFilters {
  search?: string;
  status?: "all" | "active" | "banned";
  role?: "all" | "customer" | "admin";
  page?: number;
  pageSize?: number;
  sortBy?: "createdAt" | "name" | "email";
  sortDirection?: "asc" | "desc";
}

export async function getCustomers(filters: CustomersFilters = {}): Promise<{
  customers: CustomerItemDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  await requireAdmin();

  const search = typeof filters.search === "string" ? filters.search.trim() : "";
  const status = parseEnumFilter(
    filters.status,
    ["all", "active", "banned"] as const,
    "all",
  );
  const role = parseEnumFilter(
    filters.role,
    ["all", "customer", "admin"] as const,
    "all",
  );
  const page = parsePage(filters.page, 1);
  const pageSize = parsePageSize(filters.pageSize, 10);
  const sortBy = parseEnumFilter(
    filters.sortBy,
    ["createdAt", "name", "email"] as const,
    "createdAt",
  );
  const sortDirection = parseEnumFilter(
    filters.sortDirection,
    ["asc", "desc"] as const,
    "desc",
  );

  const conditions = [];
  if (search) {
    conditions.push(ilike(user.email, `%${search}%`));
  }
  if (role !== "all") {
    conditions.push(eq(user.role, role));
  }
  if (status === "banned") {
    conditions.push(eq(user.banned, true));
  } else if (status === "active") {
    conditions.push(or(eq(user.banned, false), isNull(user.banned))!);
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortColumn =
    sortBy === "name"
      ? user.name
      : sortBy === "email"
        ? user.email
        : user.createdAt;
  const orderExpr = sortDirection === "asc" ? asc(sortColumn) : desc(sortColumn);

  const [{ total }] = await db
    .select({ total: count() })
    .from(user)
    .where(whereClause);

  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      phone: user.phone,
      role: user.role,
      banned: user.banned,
      banReason: user.banReason,
      banExpires: user.banExpires,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(whereClause)
    .orderBy(orderExpr)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const userIds = users.map((u) => u.id);

  const orderStats =
    userIds.length > 0
      ? await db
          .select({
            userId: shopOrder.userId,
            ordersCount: count().as("ordersCount"),
            totalSpent:
              sql<number>`COALESCE(SUM(CASE WHEN ${shopOrder.paymentStatus} = 'paid' THEN ${shopOrder.total} ELSE 0 END), 0)`.as(
                "totalSpent",
              ),
          })
          .from(shopOrder)
          .where(inArray(shopOrder.userId, userIds))
          .groupBy(shopOrder.userId)
      : [];

  const statsMap = new Map(orderStats.map((s) => [s.userId, s]));

  const rawCustomers = users.map((u) => {
    const stats = statsMap.get(u.id);
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image ?? null,
      phone: u.phone ?? null,
      role: u.role ?? "customer",
      banned: u.banned ?? false,
      banReason: u.banReason ?? null,
      banExpires: u.banExpires ? new Date(u.banExpires) : null,
      emailVerified: u.emailVerified ?? false,
      createdAt: new Date(u.createdAt),
      ordersCount: Number(stats?.ordersCount ?? 0),
      totalSpent: Number(stats?.totalSpent ?? 0),
    };
  });

  return {
    customers: serializeCustomerItems(rawCustomers),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getCustomerStats(): Promise<CustomerStatsDTO> {
  const [stats] = await db
    .select({
      total: count(),
      active: sql<number>`COUNT(CASE WHEN ${user.banned} = false OR ${user.banned} IS NULL THEN 1 END)`,
      banned: sql<number>`COUNT(CASE WHEN ${user.banned} = true THEN 1 END)`,
      verified: sql<number>`COUNT(CASE WHEN ${user.emailVerified} = true THEN 1 END)`,
      admins: sql<number>`COUNT(CASE WHEN ${user.role} = 'admin' THEN 1 END)`,
    })
    .from(user);

  return serializeCustomerStats({
    total: stats?.total ?? 0,
    active: Number(stats?.active ?? 0),
    banned: Number(stats?.banned ?? 0),
    verified: Number(stats?.verified ?? 0),
    admins: Number(stats?.admins ?? 0),
  });
}

export async function getCustomerById(id: string) {
  if (!uuidSchema.safeParse(id).success) return null;

  const response = await auth.api.getUser({
    headers: await headers(),
    query: { id },
  });

  if (!response) return null;

  const [orderStats] = await db
    .select({
      ordersCount: count().as("ordersCount"),
      totalSpent:
        sql<number>`COALESCE(SUM(CASE WHEN ${shopOrder.paymentStatus} = 'paid' THEN ${shopOrder.total} ELSE 0 END), 0)`.as(
          "totalSpent",
        ),
    })
    .from(shopOrder)
    .where(eq(shopOrder.userId, id));

  return {
    ...response,
    phone: (response as { phone?: string | null }).phone ?? null,
    ordersCount: Number(orderStats?.ordersCount ?? 0),
    totalSpent: Number(orderStats?.totalSpent ?? 0),
  };
}

export async function getCustomerDetail(
  id: string,
): Promise<CustomerDetailDTO | null> {
  if (!uuidSchema.safeParse(id).success) return null;

  const [userData] = await db
    .select()
    .from(user)
    .where(eq(user.id, id))
    .limit(1);

  if (!userData) return null;

  const [orderStats, addresses, recentOrders, reviewsResult, wishlistResult] =
    await Promise.all([
      db
        .select({
          ordersCount: count(),
          totalSpent: sql<number>`COALESCE(SUM(CASE WHEN ${shopOrder.paymentStatus} = 'paid' THEN ${shopOrder.total} ELSE 0 END), 0)`,
        })
        .from(shopOrder)
        .where(eq(shopOrder.userId, id)),

      db
        .select()
        .from(address)
        .where(eq(address.userId, id))
        .orderBy(desc(address.isDefault), desc(address.createdAt)),

      db
        .select({
          id: shopOrder.id,
          orderNumber: shopOrder.orderNumber,
          status: shopOrder.status,
          paymentStatus: shopOrder.paymentStatus,
          total: shopOrder.total,
          createdAt: shopOrder.createdAt,
          itemsCount: count(orderItem.id),
        })
        .from(shopOrder)
        .leftJoin(orderItem, eq(orderItem.orderId, shopOrder.id))
        .where(eq(shopOrder.userId, id))
        .groupBy(shopOrder.id)
        .orderBy(desc(shopOrder.createdAt))
        .limit(10),

      db.select({ count: count() }).from(review).where(eq(review.userId, id)),

      db
        .select({ count: count() })
        .from(wishlist)
        .where(eq(wishlist.userId, id)),
    ]);

  const ordersWithItems = recentOrders.map((order) => ({
    ...order,
    total: Number(order.total),
  }));

  return serializeCustomerDetail({
    id: userData.id,
    name: userData.name,
    email: userData.email,
    image: userData.image,
    phone: userData.phone,
    role: userData.role ?? "customer",
    banned: userData.banned ?? false,
    banReason: userData.banReason,
    banExpires: userData.banExpires,
    emailVerified: userData.emailVerified,
    createdAt: userData.createdAt,
    updatedAt: userData.updatedAt,
    ordersCount: orderStats[0]?.ordersCount ?? 0,
    totalSpent: Number(orderStats[0]?.totalSpent ?? 0),
    addresses: addresses.map((a) => ({
      id: a.id,
      label: a.label,
      fullName: a.fullName,
      phone: a.phone,
      street: a.street,
      city: a.city,
      state: a.state,
      postalCode: a.postalCode,
      country: a.country,
      isDefault: a.isDefault,
    })),
    recentOrders: ordersWithItems,
    reviewsCount: reviewsResult[0]?.count ?? 0,
    wishlistCount: wishlistResult[0]?.count ?? 0,
  });
}
