import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockDb, mockNotFound, mockRequireAdmin } = vi.hoisted(() => {
  const mockNotFound = vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  });
  const mockRequireAdmin = vi.fn();

  const mockDb = {
    select: vi.fn(),
    query: {
      product: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
    },
  };

  return { mockDb, mockNotFound, mockRequireAdmin };
});

vi.mock("@/database", () => ({
  db: mockDb,
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: mockRequireAdmin,
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getUser: vi.fn(),
    },
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

import { getOrderById as getAdminOrderById, getOrders } from "@/app/admin/orders/_lib/queries";
import { getOrderConfirmation } from "@/app/(store)/checkout/_lib/queries";
import { getCustomerDetail, getCustomers } from "@/app/admin/customers/_lib/queries";
import { getProductById, getProducts } from "@/app/admin/products/_lib/queries";
import { getCoupons } from "@/app/admin/coupons/_lib/queries";
import { getReviews } from "@/app/admin/reviews/_lib/queries";
import { getWaitlist } from "@/app/admin/waitlist/_lib/queries";
import { getSubscribers } from "@/app/admin/settings/_lib/queries";
import AdminOrderDetailPage from "@/app/admin/orders/[id]/page";

describe("Issue 26: Validate order/admin UUIDs, filters, and page numbers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAdmin.mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "sess-1" },
    });
  });

  describe("Bad UUIDs return null / notFound() without querying the database", () => {
    it("returns null from admin getOrderById and calls notFound() on page for invalid UUID", async () => {
      const order = await getAdminOrderById("not-a-uuid");
      expect(order).toBeNull();
      expect(mockDb.select).not.toHaveBeenCalled();

      await expect(
        AdminOrderDetailPage({ params: Promise.resolve({ id: "not-a-uuid" }) }),
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("returns null from getOrderConfirmation for invalid UUID without querying DB", async () => {
      const confirmation = await getOrderConfirmation(
        "not-a-uuid",
        "11111111-1111-4111-8111-111111111111",
      );
      expect(confirmation).toBeNull();
      expect(mockDb.select).not.toHaveBeenCalled();
    });

    it("returns null from getCustomerDetail and getProductById for invalid UUIDs", async () => {
      const customer = await getCustomerDetail("bad-id");
      const product = await getProductById("bad-id");
      expect(customer).toBeNull();
      expect(product).toBeNull();
      expect(mockDb.select).not.toHaveBeenCalled();
      expect(mockDb.query.product.findFirst).not.toHaveBeenCalled();
    });
  });

  describe("Invalid admin filters and page numbers fall back to defaults", () => {
    function setupEmptyPaginatedDbMock() {
      mockDb.select.mockImplementation((fields?: Record<string, unknown>) => {
        if (fields && "total" in fields && Object.keys(fields).length === 1) {
          return {
            from: vi.fn(() => ({
              where: vi.fn().mockResolvedValue([{ total: 0 }]),
            })),
          };
        }
        return {
          from: vi.fn(() => {
            const chain = {
              innerJoin: vi.fn(() => chain),
              leftJoin: vi.fn(() => chain),
              where: vi.fn(() => chain),
              groupBy: vi.fn(() => chain),
              orderBy: vi.fn(() => chain),
              limit: vi.fn(() => chain),
              offset: vi.fn().mockResolvedValue([]),
            };
            return chain;
          }),
        };
      });
      mockDb.query.product.findMany.mockResolvedValue([]);
    }

    it("sanitizes invalid page numbers (negative, zero, NaN, float) to page 1", async () => {
      setupEmptyPaginatedDbMock();

      const ordersRes = await getOrders({
        page: -3,
        status: "invalid-status",
        paymentStatus: "invalid-payment",
      });
      expect(ordersRes.page).toBe(1);

      const waitlistRes = await getWaitlist({
        page: Number.NaN,
        status: "bogus" as never,
      });
      expect(waitlistRes.page).toBe(1);

      const productsRes = await getProducts({
        page: 0,
        status: "bogus" as never,
      });
      expect(productsRes.page).toBe(1);

      const couponsRes = await getCoupons({
        page: 1.7,
        status: "bogus" as never,
      });
      expect(couponsRes.page).toBe(1);

      const reviewsRes = await getReviews({
        page: -1,
        status: "bogus" as never,
      });
      expect(reviewsRes.page).toBe(1);

      const subscribersRes = await getSubscribers({
        page: Number.NaN,
        status: "bogus" as never,
      });
      expect(subscribersRes.page).toBe(1);

      const customersRes = await getCustomers({
        page: -2,
        status: "bogus" as never,
        role: "bogus" as never,
      });
      expect(customersRes.page).toBe(1);
    });
  });
});
