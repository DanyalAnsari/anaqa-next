import "server-only";

import { db } from "@/database";
import {
  shopOrder,
  user,
  product,
  productVariant,
  category,
  orderItem,
} from "@/database/schemas";
import { eq, sql, and, gte, count, desc } from "drizzle-orm";
import {
  type DashboardStatsDTO,
  type RecentOrderDTO,
  type LowStockProductDTO,
  type TopProductDTO,
  type ChartDataPointDTO,
  type ReportStatsDTO,
  serializeDashboardStats,
  serializeRecentOrders,
  serializeLowStockProducts,
  serializeTopProducts,
  serializeChartData,
  serializeReportStats,
} from "./dto";

function getComparisonDate(): Date {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return date;
}

function getPreviousPeriodDate(): Date {
  const date = new Date();
  date.setDate(date.getDate() - 60);
  return date;
}

function calcChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100 * 10) / 10;
}

export async function getDashboardStats(): Promise<DashboardStatsDTO> {
  const thirtyDaysAgo = getComparisonDate();
  const sixtyDaysAgo = getPreviousPeriodDate();

  const [revenueResult, ordersResult, customersResult, productsResult] =
    await Promise.all([
      db
        .select({ total: sql<number>`COALESCE(SUM(${shopOrder.total}), 0)` })
        .from(shopOrder)
        .where(eq(shopOrder.paymentStatus, "paid")),

      db.select({ count: count() }).from(shopOrder),

      db.select({ count: count() }).from(user).where(eq(user.role, "customer")),

      db
        .select({ count: count() })
        .from(product)
        .where(eq(product.isActive, true)),
    ]);

  const [prevRevenueResult, prevOrdersResult, prevCustomersResult] =
    await Promise.all([
      db
        .select({ total: sql<number>`COALESCE(SUM(${shopOrder.total}), 0)` })
        .from(shopOrder)
        .where(
          and(
            eq(shopOrder.paymentStatus, "paid"),
            gte(shopOrder.createdAt, thirtyDaysAgo),
          ),
        ),

      db
        .select({ count: count() })
        .from(shopOrder)
        .where(gte(shopOrder.createdAt, thirtyDaysAgo)),

      db
        .select({ count: count() })
        .from(user)
        .where(
          and(eq(user.role, "customer"), gte(user.createdAt, thirtyDaysAgo)),
        ),
    ]);

  const [prevPrevRevenueResult, prevPrevOrdersResult, prevPrevCustomersResult] =
    await Promise.all([
      db
        .select({ total: sql<number>`COALESCE(SUM(${shopOrder.total}), 0)` })
        .from(shopOrder)
        .where(
          and(
            eq(shopOrder.paymentStatus, "paid"),
            gte(shopOrder.createdAt, sixtyDaysAgo),
            sql`${shopOrder.createdAt} < ${thirtyDaysAgo}`,
          ),
        ),

      db
        .select({ count: count() })
        .from(shopOrder)
        .where(
          and(
            gte(shopOrder.createdAt, sixtyDaysAgo),
            sql`${shopOrder.createdAt} < ${thirtyDaysAgo}`,
          ),
        ),

      db
        .select({ count: count() })
        .from(user)
        .where(
          and(
            eq(user.role, "customer"),
            gte(user.createdAt, sixtyDaysAgo),
            sql`${user.createdAt} < ${thirtyDaysAgo}`,
          ),
        ),
    ]);

  const currentRevenue = Number(prevRevenueResult[0]?.total ?? 0);
  const prevRevenue = Number(prevPrevRevenueResult[0]?.total ?? 0);

  const currentOrders = prevOrdersResult[0]?.count ?? 0;
  const prevOrders = prevPrevOrdersResult[0]?.count ?? 0;

  const currentCustomers = prevCustomersResult[0]?.count ?? 0;
  const prevCustomers = prevPrevCustomersResult[0]?.count ?? 0;

  return serializeDashboardStats({
    totalRevenue: Number(revenueResult[0]?.total ?? 0),
    totalOrders: ordersResult[0]?.count ?? 0,
    totalCustomers: customersResult[0]?.count ?? 0,
    totalProducts: productsResult[0]?.count ?? 0,
    revenueChange: calcChange(currentRevenue, prevRevenue),
    ordersChange: calcChange(currentOrders, prevOrders),
    customersChange: calcChange(currentCustomers, prevCustomers),
    productsChange: 0,
  });
}

export async function getRecentOrders(limit = 10): Promise<RecentOrderDTO[]> {
  const orders = await db.query.shopOrder.findMany({
    orderBy: (order, { desc }) => [desc(order.createdAt)],
    limit,
    columns: {
      id: true,
      orderNumber: true,
      shippingFullName: true,
      status: true,
      paymentStatus: true,
      total: true,
      createdAt: true,
    },
    with: {
      user: {
        columns: {
          email: true,
        },
      },
      items: {
        columns: {
          id: true,
        },
      },
    },
  });

  const rawOrders = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.shippingFullName,
    customerEmail: order.user?.email ?? "",
    status: order.status,
    paymentStatus: order.paymentStatus,
    total: order.total,
    itemsCount: order.items.length,
    createdAt: order.createdAt,
  }));

  return serializeRecentOrders(rawOrders);
}

export async function getLowStockProducts(
  threshold = 10,
  limit = 5,
): Promise<LowStockProductDTO[]> {
  const lowStockProducts = await db.query.product.findMany({
    where: (product, { and, eq, lte }) =>
      and(eq(product.isActive, true), lte(product.totalStock, threshold)),
    orderBy: (product, { asc }) => [asc(product.totalStock)],
    limit,
    columns: {
      id: true,
      name: true,
      slug: true,
      totalStock: true,
    },
  });

  return serializeLowStockProducts(lowStockProducts);
}

export async function getTopSellingProducts(
  limit = 5,
): Promise<TopProductDTO[]> {
  const topProducts = await db.query.product.findMany({
    where: (product, { eq }) => eq(product.isActive, true),
    orderBy: (product, { desc }) => [desc(product.soldCount)],
    limit,
    columns: {
      id: true,
      name: true,
      slug: true,
      soldCount: true,
      price: true,
    },
  });

  return serializeTopProducts(topProducts);
}

export async function getRevenueChartData(): Promise<ChartDataPointDTO[]> {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  try {
    const raw = await db
      .select({
        date: sql<string>`TO_CHAR(${shopOrder.createdAt}, 'YYYY-MM-DD')`,
        revenue: sql<number>`COALESCE(SUM(CASE WHEN ${shopOrder.paymentStatus} = 'paid' THEN ${shopOrder.total} ELSE 0 END), 0)`,
        orders: count(),
      })
      .from(shopOrder)
      .where(gte(shopOrder.createdAt, ninetyDaysAgo))
      .groupBy(sql`TO_CHAR(${shopOrder.createdAt}, 'YYYY-MM-DD')`)
      .orderBy(sql`TO_CHAR(${shopOrder.createdAt}, 'YYYY-MM-DD')`);

    const map = new Map<string, { revenue: number; orders: number }>();
    for (const r of raw) {
      if (r.date) {
        map.set(r.date, {
          revenue: Number(r.revenue),
          orders: Number(r.orders),
        });
      }
    }

    const result: ChartDataPointDTO[] = [];
    const today = new Date();
    for (let i = 90; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const existing = map.get(key);
      result.push({
        date: key,
        revenue: existing?.revenue ?? 0,
        orders: existing?.orders ?? 0,
      });
    }
    return serializeChartData(result);
  } catch (error) {
    console.error("Failed to fetch revenue chart data:", error);
    return [];
  }
}

export async function getReportStats(): Promise<ReportStatsDTO> {
  const [
    stockStats,
    variantCountResult,
    outOfStockResult,
    lowStockResult,
    valuationResult,
    paymentStats,
    paymentMethods,
    ordersStatus,
    categoryRevenue,
  ] = await Promise.all([
    // Inventory totals
    db
      .select({
        totalProducts: count(),
        totalUnits: sql<number>`COALESCE(SUM(${product.totalStock}), 0)`,
      })
      .from(product)
      .where(eq(product.isActive, true)),

    // Variants count
    db.select({ count: count() }).from(productVariant),

    // Out of stock
    db
      .select({ count: count() })
      .from(product)
      .where(and(eq(product.isActive, true), eq(product.totalStock, 0))),

    // Low stock (1 - 10)
    db
      .select({ count: count() })
      .from(product)
      .where(
        and(
          eq(product.isActive, true),
          sql`${product.totalStock} > 0 AND ${product.totalStock} <= 10`,
        ),
      ),

    // Stock valuation (sum of price * totalStock)
    db
      .select({
        valuation: sql<number>`COALESCE(SUM(${product.price} * ${product.totalStock}), 0)`,
      })
      .from(product)
      .where(eq(product.isActive, true)),

    // Payments totals breakdown
    db
      .select({
        paymentStatus: shopOrder.paymentStatus,
        total: sql<number>`COALESCE(SUM(${shopOrder.total}), 0)`,
        count: count(),
      })
      .from(shopOrder)
      .groupBy(shopOrder.paymentStatus),

    // Revenue by payment method
    db
      .select({
        method: shopOrder.paymentMethod,
        revenue: sql<number>`COALESCE(SUM(CASE WHEN ${shopOrder.paymentStatus} = 'paid' THEN ${shopOrder.total} ELSE 0 END), 0)`,
        orders: count(),
      })
      .from(shopOrder)
      .groupBy(shopOrder.paymentMethod),

    // Orders by status
    db
      .select({
        status: shopOrder.status,
        count: count(),
      })
      .from(shopOrder)
      .groupBy(shopOrder.status),

    // Top categories by revenue
    db
      .select({
        categoryName: category.name,
        revenue: sql<number>`COALESCE(SUM(${orderItem.totalPrice}), 0)`,
        itemsSold: sql<number>`COALESCE(SUM(${orderItem.quantity}), 0)`,
      })
      .from(orderItem)
      .innerJoin(
        productVariant,
        eq(productVariant.id, orderItem.productVariantId),
      )
      .innerJoin(product, eq(product.id, productVariant.productId))
      .innerJoin(category, eq(category.id, product.categoryId))
      .innerJoin(shopOrder, eq(shopOrder.id, orderItem.orderId))
      .where(eq(shopOrder.paymentStatus, "paid"))
      .groupBy(category.name)
      .orderBy(desc(sql`COALESCE(SUM(${orderItem.totalPrice}), 0)`))
      .limit(6),
  ]);

  const pMap = new Map(
    paymentStats.map((p) => [
      p.paymentStatus,
      { total: Number(p.total), count: Number(p.count) },
    ]),
  );

  const totalOrdersCount = ordersStatus.reduce(
    (acc, cur) => acc + Number(cur.count),
    0,
  );

  const reportData = {
    inventory: {
      totalProducts: Number(stockStats[0]?.totalProducts ?? 0),
      totalVariants: Number(variantCountResult[0]?.count ?? 0),
      totalUnitsInStock: Number(stockStats[0]?.totalUnits ?? 0),
      lowStockCount: Number(lowStockResult[0]?.count ?? 0),
      outOfStockCount: Number(outOfStockResult[0]?.count ?? 0),
      stockValuation: Number(valuationResult[0]?.valuation ?? 0),
    },
    payments: {
      paidTotal: pMap.get("paid")?.total ?? 0,
      paidCount: pMap.get("paid")?.count ?? 0,
      pendingTotal: pMap.get("pending")?.total ?? 0,
      pendingCount: pMap.get("pending")?.count ?? 0,
      failedTotal: pMap.get("failed")?.total ?? 0,
      failedCount: pMap.get("failed")?.count ?? 0,
      refundedTotal: pMap.get("refunded")?.total ?? 0,
      refundedCount: pMap.get("refunded")?.count ?? 0,
    },
    revenueByPaymentMethod: paymentMethods.map((m) => ({
      method: m.method,
      revenue: Number(m.revenue),
      orders: Number(m.orders),
    })),
    ordersByStatus: ordersStatus.map((s) => ({
      status: s.status,
      count: Number(s.count),
      percentage:
        totalOrdersCount > 0
          ? Math.round((Number(s.count) / totalOrdersCount) * 100 * 10) / 10
          : 0,
    })),
    revenueByCategory: categoryRevenue.map((c) => ({
      categoryName: c.categoryName,
      revenue: Number(c.revenue),
      itemsSold: Number(c.itemsSold),
    })),
  };

  return serializeReportStats(reportData);
}
