import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getUserOrders,
  getOrderById,
  getRecentOrders,
} from "@/app/account/orders/_lib/queries";
import { db } from "@/database";

vi.mock("@/database", () => {
  const mockDb = {
    query: {
      shopOrder: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
    },
  };
  return { db: mockDb };
});

describe("Orders DAL Queries", () => {
  const userId = "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d";
  const orderId = "b1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d";

  const rawOrder = {
    id: orderId,
    orderNumber: "ORD-2026-0001",
    userId,
    subtotal: "250.00",
    shipping: "0.00",
    discount: "25.00",
    tax: "33.75",
    total: "258.75",
    shippingFullName: "John Doe",
    shippingPhone: "+966501234567",
    shippingStreet: "King Fahd Road",
    shippingCity: "Riyadh",
    shippingState: "Riyadh Province",
    shippingPostalCode: "12345",
    shippingCountry: "SA",
    shippingMethod: "standard",
    paymentMethod: "card" as const,
    paymentStatus: "paid" as const,
    stripePaymentIntentId: "pi_123456",
    paidAt: new Date("2026-01-01T12:00:00Z"),
    status: "confirmed" as const,
    couponCode: null,
    couponDiscountType: null,
    couponDiscountValue: null,
    customerNote: null,
    adminNote: null,
    createdAt: new Date("2026-01-01T11:55:00Z"),
    updatedAt: new Date("2026-01-01T12:00:00Z"),
    items: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getUserOrders", () => {
    it("fetches orders for user and returns serialized DTOs", async () => {
      vi.mocked(db.query.shopOrder.findMany).mockResolvedValue([rawOrder as any]);

      const result = await getUserOrders(userId);

      expect(result).toHaveLength(1);
      expect(result[0].orderNumber).toBe("ORD-2026-0001");
      expect(result[0].total).toBe(258.75);
      expect(db.query.shopOrder.findMany).toHaveBeenCalledTimes(1);
    });
  });

  describe("getOrderById", () => {
    it("returns null when invalid UUID is passed without calling db", async () => {
      const result = await getOrderById("not-a-uuid", userId);
      expect(result).toBeNull();
      expect(db.query.shopOrder.findFirst).not.toHaveBeenCalled();
    });

    it("returns serialized order detail with status history when found", async () => {
      const rawOrderDetail = {
        ...rawOrder,
        statusHistory: [
          {
            id: "c1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
            orderId,
            status: "confirmed" as const,
            note: "Confirmed",
            occurredAt: new Date("2026-01-01T12:00:00Z"),
            createdAt: new Date("2026-01-01T12:00:00Z"),
            updatedAt: new Date("2026-01-01T12:00:00Z"),
          },
        ],
      };
      vi.mocked(db.query.shopOrder.findFirst).mockResolvedValue(rawOrderDetail as any);

      const result = await getOrderById(orderId, userId);

      expect(result).not.toBeNull();
      expect(result?.orderNumber).toBe("ORD-2026-0001");
      expect(result?.statusHistory).toHaveLength(1);
      expect(db.query.shopOrder.findFirst).toHaveBeenCalledTimes(1);
    });

    it("returns null when order is not found", async () => {
      vi.mocked(db.query.shopOrder.findFirst).mockResolvedValue(undefined as any);

      const result = await getOrderById(orderId, userId);
      expect(result).toBeNull();
    });
  });

  describe("getRecentOrders", () => {
    it("fetches recent orders with limit and maps to RecentOrderDTO", async () => {
      vi.mocked(db.query.shopOrder.findMany).mockResolvedValue([
        {
          id: orderId,
          orderNumber: "ORD-2026-0001",
          status: "confirmed" as const,
          total: "258.75",
          createdAt: new Date("2026-01-01T12:00:00Z"),
          items: [{ id: "item-1" }],
        } as any,
      ]);

      const result = await getRecentOrders(userId, 3);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: orderId,
        orderNumber: "ORD-2026-0001",
        status: "confirmed",
        total: 258.75,
        createdAt: expect.any(Date),
        itemCount: 1,
      });
      expect(db.query.shopOrder.findMany).toHaveBeenCalled();
    });
  });
});
