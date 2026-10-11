import { describe, it, expect } from "vitest";
import { reportStatsDtoSchema, serializeReportStats } from "@/app/admin/_lib/dto";

describe("Admin Reports DTO", () => {
  const validReportData = {
    inventory: {
      totalProducts: 25,
      totalVariants: 75,
      totalUnitsInStock: 450,
      lowStockCount: 3,
      outOfStockCount: 1,
      stockValuation: 50000,
    },
    payments: {
      paidTotal: 15400,
      paidCount: 42,
      pendingTotal: 1200,
      pendingCount: 4,
      failedTotal: 300,
      failedCount: 1,
      refundedTotal: 450,
      refundedCount: 2,
    },
    revenueByPaymentMethod: [
      { method: "stripe", revenue: 10000, orders: 28 },
      { method: "cod", revenue: 5400, orders: 14 },
    ],
    ordersByStatus: [
      { status: "delivered", count: 30, percentage: 71.4 },
      { status: "shipped", count: 8, percentage: 19 },
      { status: "pending", count: 4, percentage: 9.6 },
    ],
    revenueByCategory: [
      { categoryName: "Abayas", revenue: 9500, itemsSold: 22 },
      { categoryName: "Hijabs", revenue: 5900, itemsSold: 35 },
    ],
  };

  it("successfully parses valid report statistics data", () => {
    const result = reportStatsDtoSchema.safeParse(validReportData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.inventory.totalProducts).toBe(25);
      expect(result.data.payments.paidTotal).toBe(15400);
      expect(result.data.revenueByPaymentMethod).toHaveLength(2);
      expect(result.data.revenueByCategory[0].categoryName).toBe("Abayas");
    }
  });

  it("serializeReportStats returns strongly typed DTO", () => {
    const dto = serializeReportStats(validReportData);
    expect(dto.inventory.totalUnitsInStock).toBe(450);
    expect(dto.payments.paidCount).toBe(42);
    expect(dto.ordersByStatus[0].status).toBe("delivered");
  });

  it("fails validation if inventory metrics are negative", () => {
    const invalidData = {
      ...validReportData,
      inventory: {
        ...validReportData.inventory,
        totalProducts: -1,
      },
    };
    const result = reportStatsDtoSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("fails validation if payment percentage exceeds 100", () => {
    const invalidData = {
      ...validReportData,
      ordersByStatus: [
        { status: "delivered", count: 30, percentage: 120 },
      ],
    };
    const result = reportStatsDtoSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
