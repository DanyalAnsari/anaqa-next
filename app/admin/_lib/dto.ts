import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { shopOrder, product } from "@/database/schemas";

// Base schemas generated via drizzle-zod
export const shopOrderBaseSchema = createSelectSchema(shopOrder);
export const productBaseSchema = createSelectSchema(product);

// Dashboard KPI Stats DTO
export const dashboardStatsDtoSchema = z.object({
  totalRevenue: z.coerce.number(),
  totalOrders: z.coerce.number(),
  totalCustomers: z.coerce.number(),
  totalProducts: z.coerce.number(),
  revenueChange: z.coerce.number(),
  ordersChange: z.coerce.number(),
  customersChange: z.coerce.number(),
  productsChange: z.coerce.number(),
});

export type DashboardStatsDTO = z.infer<typeof dashboardStatsDtoSchema>;

// Recent Order DTO
export const recentOrderDtoSchema = shopOrderBaseSchema
  .pick({
    id: true,
    orderNumber: true,
    status: true,
    paymentStatus: true,
    createdAt: true,
  })
  .extend({
    customerName: z.string(),
    customerEmail: z.string(),
    total: z.coerce.number(),
    itemsCount: z.coerce.number(),
  });

export type RecentOrderDTO = z.infer<typeof recentOrderDtoSchema>;

// Low Stock Product DTO
export const lowStockProductDtoSchema = productBaseSchema.pick({
  id: true,
  name: true,
  slug: true,
  totalStock: true,
});

export type LowStockProductDTO = z.infer<typeof lowStockProductDtoSchema>;

// Top Selling Product DTO
export const topProductDtoSchema = productBaseSchema
  .pick({
    id: true,
    name: true,
    slug: true,
    soldCount: true,
  })
  .extend({
    price: z.coerce.number(),
  });

export type TopProductDTO = z.infer<typeof topProductDtoSchema>;

// Chart Data Point DTO
export const chartDataPointDtoSchema = z.object({
  date: z.string(),
  revenue: z.coerce.number(),
  orders: z.coerce.number(),
});

export type ChartDataPointDTO = z.infer<typeof chartDataPointDtoSchema>;

// Serializer functions
export function serializeDashboardStats(data: unknown): DashboardStatsDTO {
  return dashboardStatsDtoSchema.parse(data);
}

export function serializeRecentOrders(data: unknown[]): RecentOrderDTO[] {
  return z.array(recentOrderDtoSchema).parse(data);
}

export function serializeLowStockProducts(data: unknown[]): LowStockProductDTO[] {
  return z.array(lowStockProductDtoSchema).parse(data);
}

export function serializeTopProducts(data: unknown[]): TopProductDTO[] {
  return z.array(topProductDtoSchema).parse(data);
}

export function serializeChartData(data: unknown[]): ChartDataPointDTO[] {
  return z.array(chartDataPointDtoSchema).parse(data);
}

export const reportStatsDtoSchema = z.object({
  inventory: z.object({
    totalProducts: z.number().int().min(0),
    totalVariants: z.number().int().min(0),
    totalUnitsInStock: z.number().int().min(0),
    lowStockCount: z.number().int().min(0),
    outOfStockCount: z.number().int().min(0),
    stockValuation: z.number().min(0),
  }),
  payments: z.object({
    paidTotal: z.number().min(0),
    paidCount: z.number().int().min(0),
    pendingTotal: z.number().min(0),
    pendingCount: z.number().int().min(0),
    failedTotal: z.number().min(0),
    failedCount: z.number().int().min(0),
    refundedTotal: z.number().min(0),
    refundedCount: z.number().int().min(0),
  }),
  revenueByPaymentMethod: z.array(
    z.object({
      method: z.string(),
      revenue: z.number().min(0),
      orders: z.number().int().min(0),
    }),
  ),
  ordersByStatus: z.array(
    z.object({
      status: z.string(),
      count: z.number().int().min(0),
      percentage: z.number().min(0).max(100),
    }),
  ),
  revenueByCategory: z.array(
    z.object({
      categoryName: z.string(),
      revenue: z.number().min(0),
      itemsSold: z.number().int().min(0),
    }),
  ),
});

export type ReportStatsDTO = z.infer<typeof reportStatsDtoSchema>;

export function serializeReportStats(data: unknown): ReportStatsDTO {
  return reportStatsDtoSchema.parse(data);
}

// Backwards compatibility aliases
export type DashboardStats = DashboardStatsDTO;
export type RecentOrder = RecentOrderDTO;
export type LowStockProduct = LowStockProductDTO;
export type TopProduct = TopProductDTO;
export type ChartDataPoint = ChartDataPointDTO;

