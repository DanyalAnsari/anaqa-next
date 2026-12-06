import { beforeEach, describe, expect, it, vi } from "vitest";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { db } from "@/database";
import { getCurrentUser } from "@/lib/auth/dal";
import { sendOrderConfirmationEmail } from "@/lib/mail";
import { placeOrder } from "@/app/(store)/checkout/_lib/actions";

const { mockAfter } = vi.hoisted(() => ({
  mockAfter: vi.fn((cb: () => unknown) => cb()),
}));

vi.mock("next/server", () => ({
  after: mockAfter,
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth/dal", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/lib/mail", () => ({
  sendOrderConfirmationEmail: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/orders/payment", () => ({
  releaseUnpaidOrders: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/database", () => ({
  db: {
    transaction: vi.fn(),
  },
}));

describe("placeOrder after() regression", () => {
  const userId = "11111111-1111-4111-8111-111111111111";
  const addressId = "22222222-2222-4222-8222-222222222222";
  const orderId = "33333333-3333-4333-8333-333333333333";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("schedules sendOrderConfirmationEmail inside next/server after()", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: userId,
      email: "fatima@example.com",
      name: "Fatima Al-Mansoor",
      role: "customer",
      emailVerified: true,
      image: null,
    });

    const shippingAddress = {
      id: addressId,
      fullName: "Fatima Al-Mansoor",
      phone: "+966500000000",
      street: "123 Olaya St",
      city: "Riyadh",
      state: "Riyadh Province",
      postalCode: "11564",
      country: "SA",
    };

    const cartItems = [
      {
        cartItemId: "item-1",
        productId: "prod-1",
        productVariantId: "var-1",
        size: "M",
        quantity: 1,
        price: "250.00",
        name: "Emerald Silk Abaya",
        stock: 5,
        isActive: true,
        sku: "ANA-EM-M",
      },
    ];

    const mockTx = {
      select: vi
        .fn()
        .mockReturnValueOnce({
          from: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          limit: vi.fn().mockResolvedValue([shippingAddress]),
        })
        .mockReturnValueOnce({
          from: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          limit: vi.fn().mockResolvedValue([{ id: "cart-1", couponCode: null }]),
        })
        .mockReturnValueOnce({
          from: vi.fn().mockReturnThis(),
          innerJoin: vi.fn().mockReturnThis(),
          where: vi.fn().mockResolvedValue(cartItems),
        }),
      insert: vi.fn().mockImplementation(() => ({
        values: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ id: orderId, orderNumber: "ORD-12345" }]),
      })),
      update: vi.fn().mockImplementation(() => ({
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ id: "var-1" }]),
      })),
      delete: vi.fn().mockImplementation(() => ({
        where: vi.fn().mockResolvedValue({}),
      })),
    };

    vi.mocked(db.transaction).mockImplementation(async (cb) =>
      cb(mockTx as unknown as Parameters<Parameters<typeof db.transaction>[0]>[0]),
    );

    const formData = new FormData();
    formData.append("addressId", addressId);
    formData.append("paymentMethod", "cod");
    formData.append("terms", "on");
    formData.append("expectedTotal", "287.50");

    await placeOrder({ error: null }, formData);

    expect(after).toHaveBeenCalledTimes(1);
    expect(sendOrderConfirmationEmail).toHaveBeenCalledTimes(1);
    expect(redirect).toHaveBeenCalledWith(`/checkout/${orderId}`);
  });
});
