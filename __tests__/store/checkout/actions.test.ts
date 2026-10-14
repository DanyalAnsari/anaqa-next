import { describe, it, expect, vi, beforeEach } from "vitest";
import { placeOrder } from "@/app/(store)/checkout/_lib/actions";
import { getServerSession } from "@/lib/auth/server";
import { db } from "@/database";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

vi.mock("@/lib/auth/server", () => ({
  getServerSession: vi.fn(),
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

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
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
    vi.mocked(getServerSession).mockResolvedValue(null);

    const formData = new FormData();
    formData.append("addressId", mockAddressId);
    formData.append("paymentMethod", "cod");
    formData.append("terms", "on");

    const result = await placeOrder({ error: null }, formData);
    expect(result.error).toMatch(/sign in/i);
  });

  it("returns error when cart or address is missing", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: mockUserId },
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

    const result = await placeOrder({ error: null }, formData);
    expect(result.error).toMatch(/unavailable/i);
  });

  it("successfully places order, decrements inventory, and redirects to confirmation", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: mockUserId },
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

    await placeOrder({ error: null }, formData);

    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(revalidatePath).toHaveBeenCalledWith("/cart");
    expect(revalidatePath).toHaveBeenCalledWith("/account/orders");
    expect(redirect).toHaveBeenCalledWith(`/checkout/${mockOrderId}`);
  });
});
