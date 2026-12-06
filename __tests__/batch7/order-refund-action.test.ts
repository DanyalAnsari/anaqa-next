import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/database";
import { requireAdmin } from "@/lib/auth/server";
import { cancelOrder } from "@/lib/orders/cancel";
import { refundPayment } from "@/lib/orders/refund";
import { updateOrderStatus } from "@/app/admin/orders/_lib/actions";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("@/lib/orders/cancel", () => ({
  cancelOrder: vi.fn(),
}));

vi.mock("@/lib/orders/refund", () => ({
  refundPayment: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/database", () => ({
  db: {
    transaction: vi.fn(),
  },
}));

describe("Issue 7: updateOrderStatus post-shipping & COD refund handling", () => {
  const orderId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({
      session: {
        id: "sess-1",
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: "admin-1",
        expiresAt: new Date(Date.now() + 60_000),
        token: "tok-1",
      },
      user: {
        id: "admin-1",
        email: "admin@anaqa.com",
        name: "Admin",
        role: "admin",
        emailVerified: true,
        image: null,
        orderUpdates: true,
        banned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    vi.mocked(cancelOrder).mockResolvedValue(true);
  });

  function mockOrderRow(row: {
    status: "processing" | "shipped" | "delivered";
    paymentMethod: "card" | "cod";
    paymentStatus: "pending" | "paid" | "refunded" | "failed";
    stripePaymentIntentId: string | null;
  }) {
    const mockTx = {
      select: vi.fn().mockImplementation(() => ({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnValue({
          for: vi.fn().mockResolvedValue([row]),
        }),
      })),
    };
    vi.mocked(db.transaction).mockImplementation(async (cb) =>
      cb(mockTx as unknown as Parameters<Parameters<typeof db.transaction>[0]>[0]),
    );
  }

  it("refunds paid delivered card order and passes restoreInventory: false when damaged is true", async () => {
    mockOrderRow({
      status: "delivered",
      paymentMethod: "card",
      paymentStatus: "paid",
      stripePaymentIntentId: "pi_123",
    });

    const result = await updateOrderStatus({
      orderId,
      status: "cancelled",
      note: "Damaged item",
      damaged: true,
    } as Parameters<typeof updateOrderStatus>[0] & { damaged: boolean });

    expect(result).toEqual({ success: true });
    expect(refundPayment).toHaveBeenCalledWith("pi_123");
    expect(cancelOrder).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        orderId,
        expectedStatus: "delivered",
        expectedPaymentStatus: "paid",
        paymentStatus: "refunded",
        note: "Damaged item",
        restoreInventory: false,
      }),
    );
  });

  it("marks paid shipped COD order as refunded without Stripe refund", async () => {
    mockOrderRow({
      status: "shipped",
      paymentMethod: "cod",
      paymentStatus: "paid",
      stripePaymentIntentId: null,
    });

    const result = await updateOrderStatus({
      orderId,
      status: "cancelled",
      note: "Cash refunded to customer",
    });

    expect(result).toEqual({ success: true });
    expect(refundPayment).not.toHaveBeenCalled();
    expect(cancelOrder).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        orderId,
        expectedStatus: "shipped",
        expectedPaymentStatus: "paid",
        paymentStatus: "refunded",
        restoreInventory: true,
      }),
    );
  });
});
