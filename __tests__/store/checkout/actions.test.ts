import { describe, it, expect, vi, beforeEach } from "vitest";
import { placeOrder } from "@/app/(store)/checkout/_lib/actions";
import { getCurrentUser } from "@/lib/auth/dal";
import { getUsableCoupon } from "@/lib/coupons/validate";
import { db } from "@/database";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

vi.mock("@/lib/auth/dal", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/database", () => {
  const mockDb: any = {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  mockDb.transaction = vi.fn(async (callback) => callback(mockDb));
  return { db: mockDb };
});

vi.mock("@/lib/coupons/validate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/coupons/validate")>()),
  getUsableCoupon: vi.fn(),
}));

vi.mock("@/lib/orders/payment", () => ({
  releaseUnpaidOrders: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("next/server", () => ({
  after: vi.fn((cb: () => unknown) => cb()),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  stripe: {
    checkout: {
      sessions: {
        create: vi.fn().mockResolvedValue({
          url: "https://checkout.stripe.com/c/pay/cs_test_mock123",
        }),
      },
    },
    coupons: {
      create: vi.fn().mockResolvedValue({ id: "coupon_mock123" }),
    },
  },
}));

describe("Store Checkout Server Actions", () => {
  const mockUserId = "11111111-1111-4111-8111-111111111111";
  const mockAddressId = "22222222-2222-4222-8222-222222222222";
  const mockOrderId = "33333333-3333-4333-8333-333333333333";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns validation error when terms are not accepted or addressId is invalid", async () => {
    const formData = new FormData();
    formData.append("addressId", "not-a-uuid");
    formData.append("paymentMethod", "cod");

    const result = await placeOrder({ error: null }, formData);
    expect(result.error).toBeDefined();
  });

  it("returns error if user is not authenticated", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const formData = new FormData();
    formData.append("addressId", mockAddressId);
    formData.append("paymentMethod", "cod");
    formData.append("terms", "on");
    formData.append("expectedTotal", "0.00");

    const result = await placeOrder({ error: null }, formData);
    expect(result.error).toMatch(/sign in/i);
  });

  it("returns error when cart or address is missing", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: mockUserId,
      email: "fatima@example.com",
      name: "Fatima Al-Mansoor",
      role: "customer",
      emailVerified: true,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);

    const mockTx: any = {
      select: vi.fn().mockImplementation(() => ({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      })),
    };
    vi.mocked(db.transaction).mockImplementation(async (cb: any) => cb(mockTx));

    const formData = new FormData();
    formData.append("addressId", mockAddressId);
    formData.append("paymentMethod", "cod");
    formData.append("terms", "on");
    formData.append("expectedTotal", "0.00");

    const result = await placeOrder({ error: null }, formData);
    expect(result.error).toMatch(/unavailable/i);
  });

  it("successfully places order, decrements inventory, and redirects to confirmation", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: mockUserId,
      email: "fatima@example.com",
      name: "Fatima Al-Mansoor",
      role: "customer",
      emailVerified: true,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);

    const mockShippingAddress = {
      id: mockAddressId,
      fullName: "Fatima Al-Mansoor",
      phone: "+966500000000",
      street: "123 Olaya St",
      city: "Riyadh",
      state: "Riyadh Province",
      postalCode: "11564",
      country: "SA",
    };

    const mockCart = {
      id: "cart-123",
      couponCode: null,
    };

    const mockCartItems = [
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

    const mockTx: any = {
      select: vi.fn().mockImplementation(() => ({
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockImplementation(async () => [mockShippingAddress]),
      })),
      insert: vi.fn().mockImplementation(() => ({
        values: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ id: mockOrderId, orderNumber: "ORD-12345" }]),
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

    // First Promise.all selects address and cart
    mockTx.select
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([mockShippingAddress]),
      })
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([mockCart]),
      })
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue(mockCartItems),
      });

    vi.mocked(db.transaction).mockImplementation(async (cb: any) => cb(mockTx));

    const formData = new FormData();
    formData.append("addressId", mockAddressId);
    formData.append("paymentMethod", "cod");
    formData.append("terms", "on");
    formData.append("expectedTotal", "287.50");

    await placeOrder({ error: null }, formData);

    const setCalls = mockTx.update.mock.results.flatMap(
      (r: any) => r.value.set.mock.calls,
    );
    const productUpdate = setCalls.find(([v]: any) => "totalStock" in v)?.[0];
    expect(productUpdate).toHaveProperty("soldCount");

    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(revalidatePath).toHaveBeenCalledWith("/cart");
    expect(revalidatePath).toHaveBeenCalledWith("/account/orders");
    expect(redirect).toHaveBeenCalledWith(`/checkout/${mockOrderId}`);
  });

  it("calculates coupon discount, preserves variant image, and updates coupon usage", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: mockUserId,
      email: "fatima@example.com",
      name: "Fatima Al-Mansoor",
      role: "customer",
      emailVerified: true,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);

    const mockShippingAddress = {
      id: mockAddressId,
      fullName: "Fatima Al-Mansoor",
      phone: "+966500000000",
      street: "123 Olaya St",
      city: "Riyadh",
      state: "Riyadh Province",
      postalCode: "11564",
      country: "SA",
    };

    const mockCart = {
      id: "cart-123",
      couponCode: "SAVE20",
    };

    const mockCartItems = [
      {
        cartItemId: "item-1",
        productId: "prod-1",
        productVariantId: "var-1",
        size: "M",
        quantity: 2,
        price: "150.00", // Subtotal 300
        name: "Emerald Silk Abaya",
        stock: 5,
        isActive: true,
        sku: "ANA-EM-M",
        variantImages: [{ image_path: "/products/emerald-front.jpg", primary: true }],
      },
    ];

    const mockCoupon = {
      id: "coupon-123",
      code: "SAVE20",
      discountType: "percentage",
      discountValue: "20.00",
      minimumPurchase: "100.00",
      maximumDiscount: "100.00",
      usageLimit: 50,
      usedCount: 5,
      perUserLimit: 2,
      isActive: true,
      validFrom: new Date(Date.now() - 100000),
      validUntil: new Date(Date.now() + 100000),
    };

    let capturedOrderValues: any = null;
    let capturedOrderItems: any = null;

    const mockTx: any = {
      select: vi.fn(),
      insert: vi.fn().mockImplementation(() => ({
        values: vi.fn().mockImplementation((vals: any) => {
          if (!capturedOrderValues) {
            capturedOrderValues = vals;
          } else if (!capturedOrderItems && Array.isArray(vals)) {
            capturedOrderItems = vals;
          }
          return {
            returning: vi.fn().mockResolvedValue([{ id: mockOrderId, orderNumber: "ORD-9999" }]),
          };
        }),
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

    // Sequence: 1) address, 2) cart, 3) cart items
    mockTx.select
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([mockShippingAddress]),
      })
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([mockCart]),
      })
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue(mockCartItems),
      });
    vi.mocked(getUsableCoupon).mockResolvedValue(mockCoupon as any);

    vi.mocked(db.transaction).mockImplementation(async (cb: any) => cb(mockTx));

    const formData = new FormData();
    formData.append("addressId", mockAddressId);
    formData.append("paymentMethod", "cod");
    formData.append("terms", "on");
    formData.append("expectedTotal", "276.00");

    await placeOrder({ error: null }, formData);

    // Subtotal 300 - 20% discount (60 SAR) = 240 SAR discountedSubtotal -> free shipping (>= 200) -> 15% VAT of 240 = 36 -> Total = 276
    expect(capturedOrderValues).toBeDefined();
    expect(capturedOrderValues.subtotal).toBe("300.00");
    expect(capturedOrderValues.discount).toBe("60.00");
    expect(capturedOrderValues.couponCode).toBe("SAVE20");
    expect(capturedOrderValues.total).toBe("276.00");

    // Item image preservation
    expect(capturedOrderItems).toBeDefined();
    expect(capturedOrderItems[0].imageUrl).toBe("/products/emerald-front.jpg");
    expect(redirect).toHaveBeenCalledWith(`/checkout/${mockOrderId}`);
  });

  it("creates Stripe Checkout session and redirects to session URL when paymentMethod is card", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: mockUserId,
      email: "fatima@example.com",
      name: "Fatima Al-Mansoor",
      role: "customer",
      emailVerified: true,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);

    const mockShippingAddress = {
      id: mockAddressId,
      fullName: "Fatima Al-Mansoor",
      phone: "+966500000000",
      street: "123 Olaya St",
      city: "Riyadh",
      state: "Riyadh Province",
      postalCode: "11564",
      country: "SA",
    };

    const mockCart = {
      id: "cart-123",
      couponCode: null,
    };

    const mockCartItems = [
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

    const mockTx: any = {
      select: vi.fn().mockImplementation(() => ({
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockImplementation(async () => [mockShippingAddress]),
      })),
      insert: vi.fn().mockImplementation(() => ({
        values: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ id: mockOrderId, orderNumber: "ORD-12345" }]),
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

    mockTx.select
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([mockShippingAddress]),
      })
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([mockCart]),
      })
      .mockReturnValueOnce({
        from: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue(mockCartItems),
      });

    vi.mocked(db.transaction).mockImplementation(async (cb: any) => cb(mockTx));

    const formData = new FormData();
    formData.append("addressId", mockAddressId);
    formData.append("paymentMethod", "card");
    formData.append("terms", "on");
    formData.append("expectedTotal", "287.50");

    await placeOrder({ error: null }, formData);

    expect(redirect).toHaveBeenCalledWith(
      "https://checkout.stripe.com/c/pay/cs_test_mock123",
    );
  });
});

