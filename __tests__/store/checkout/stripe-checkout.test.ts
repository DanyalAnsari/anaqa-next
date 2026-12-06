import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { placeOrder } from "@/app/(store)/checkout/_lib/actions";
import { createFakeDb } from "@/__tests__/__mocks__/fake-db";
import { db } from "@/database";
import { getCurrentUser } from "@/lib/auth/dal";
import { stripe } from "@/lib/stripe";

vi.mock("@/lib/auth/dal", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/lib/mail", () => ({
  sendOrderConfirmationEmail: vi.fn(async () => {}),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/server", () => ({
  after: vi.fn((cb: () => unknown) => cb()),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/database", () => ({ db: { transaction: vi.fn() } }));
vi.mock("@/lib/stripe", () => ({
  stripe: {
    checkout: { sessions: { create: vi.fn() } },
    coupons: { create: vi.fn() },
  },
}));

const userId = "11111111-1111-4111-8111-111111111111";
const addressId = "22222222-2222-4222-8222-222222222222";
const orderId = "33333333-3333-4333-8333-333333333333";

function setup(overrides: Record<string, unknown[]> = {}) {
  const fake = createFakeDb({
    "select address": [
      {
        id: addressId,
        fullName: "Test User",
        phone: "+966500000000",
        street: "1 Street",
        city: "Riyadh",
        state: "Riyadh",
        postalCode: "11564",
        country: "SA",
      },
    ],
    "select cart": [{ id: "cart-1", couponCode: "SAVE20" }],
    "select cart_item": [
      {
        productId: "product-1",
        productVariantId: "variant-1",
        size: "M",
        quantity: 2,
        price: "150.00",
        name: "Abaya",
        stock: 5,
        sku: "SKU-M",
        variantImages: [],
        isActive: true,
      },
    ],
    "select coupon": [
      {
        id: "coupon-1",
        code: "SAVE20",
        discountType: "percentage",
        discountValue: "20.00",
        minimumPurchase: null,
        maximumDiscount: null,
        usageLimit: 50,
        usedCount: 5,
        perUserLimit: 2,
      },
    ],
    "insert shop_order": [{ id: orderId }],
    "update coupon": [{ id: "coupon-1" }],
    "update product_variant": [{ id: "variant-1", productId: "product-1" }],
    "update shop_order": [{ couponCode: "SAVE20", userId }],
    "select order_item": [{ productVariantId: "variant-1", quantity: 2 }],
    ...overrides,
  });
  vi.mocked(db.transaction).mockImplementation((async (
    run: (tx: unknown) => unknown,
  ) => run(fake.client)) as never);
  return fake;
}

function submit(paymentMethod: "card" | "cod", expectedTotal = "276.00") {
  const formData = new FormData();
  formData.append("addressId", addressId);
  formData.append("paymentMethod", paymentMethod);
  formData.append("terms", "on");
  formData.append("expectedTotal", expectedTotal);
  return placeOrder({ error: null }, formData);
}

describe("checkout payment handling", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: userId,
      email: "test@example.com",
      name: "Test User",
    } as never);
    vi.mocked(stripe.coupons.create).mockResolvedValue({ id: "c_1" } as never);
    vi.mocked(stripe.checkout.sessions.create).mockResolvedValue({
      url: "https://checkout.stripe.com/x",
    } as never);
  });

  it("keeps the cart until a card payment succeeds", async () => {
    const fake = setup();

    await submit("card");

    expect(redirect).toHaveBeenCalledWith("https://checkout.stripe.com/x");
    expect(fake.find("delete", "cart_item")).toEqual([]);
    expect(fake.find("update", "cart")).toEqual([]);
  });

  it("clears the cart and coupon for cash on delivery", async () => {
    const fake = setup();

    await submit("cod");

    expect(fake.find("delete", "cart_item")).toHaveLength(1);
    expect(fake.find("update", "cart")[0].values).toEqual({ couponCode: null });
  });

  it("limits the session lifetime and tags the payment intent", async () => {
    setup();
    const now = Date.now() / 1000;

    await submit("card");

    const params = vi.mocked(stripe.checkout.sessions.create).mock
      .calls[0][0]!;
    expect(params.expires_at).toBeGreaterThan(now + 30 * 60);
    expect(params.expires_at).toBeLessThan(now + 35 * 60);
    expect(params.payment_intent_data?.metadata).toEqual({ orderId });
  });

  it.each([
    ["session", () => stripe.checkout.sessions.create],
    ["coupon", () => stripe.coupons.create],
  ])("cancels the order when the Stripe %s fails", async (_name, method) => {
    const fake = setup();
    vi.mocked(method() as () => unknown).mockImplementation(() =>
      Promise.reject(new Error("secret")),
    );

    const result = await submit("card");

    expect(result.error).toBeTruthy();
    expect(result.error).not.toContain("secret");
    expect(redirect).not.toHaveBeenCalled();
    expect(fake.find("update", "shop_order")[0].values).toMatchObject({
      status: "cancelled",
      paymentStatus: "failed",
    });
    // One update takes the stock, the other returns it
    expect(fake.find("update", "product_variant")).toHaveLength(2);
    expect(fake.find("delete", "cart_item")).toEqual([]);
  });

  it("10: rejects an unusable coupon instead of charging full price", async () => {
    const fake = setup({
      "select coupon_usage": [{ id: "usage-1" }, { id: "usage-2" }],
    });

    const result = await submit("card");

    expect(result.error).toMatch(/coupon/i);
    expect(fake.writes()).toEqual([]);
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it.each(["card", "cod"] as const)(
    "N19: a new %s order releases the customer's unpaid card orders first",
    async (method) => {
      const fake = setup({
        "select shop_order": [{ id: "old-order", paymentStatus: "failed" }],
      });

      await submit(method);

      const lookup = fake.find("select", "shop_order")[0];
      expect(lookup.locked).toBe(true);
      expect(lookup.where?.params).toEqual([
        userId,
        "card",
        "pending",
        "pending",
        "failed",
      ]);
      const release = fake.find("update", "shop_order")[0];
      expect(release.values).toMatchObject({ status: "cancelled" });
      expect(release.where?.params).toEqual(["old-order", "pending", "failed"]);
      // Stock and coupon limits must be read after the release
      const position = fake.queries.indexOf(release);
      expect(position).toBeLessThan(
        fake.queries.indexOf(fake.find("select", "cart_item")[0]),
      );
      expect(fake.find("insert", "shop_order")).toHaveLength(1);
    },
  );

  it("14: rejects a total that differs from the one shown", async () => {
    const fake = setup();

    const result = await submit("card", "200.00");

    expect(result.error).toMatch(/prices changed/i);
    expect(fake.find("insert", "shop_order")).toEqual([]);
    expect(revalidatePath).toHaveBeenCalledWith("/checkout");
  });

  it("14: rejects an inactive product instead of dropping it", async () => {
    const fake = setup({
      "select cart_item": [
        { productVariantId: "v", name: "Abaya", isActive: false, quantity: 1, stock: 5, price: "150.00" },
      ],
    });

    const result = await submit("card");

    expect(result.error).toMatch(/Abaya.*no longer available/);
    expect(fake.find("insert", "shop_order")).toEqual([]);
    // The join must not filter inactive products out first
    expect(fake.find("select", "cart_item")[0].fields?.isActive).toBe(
      "product.is_active",
    );
  });

  it("10: fails when another order took the last coupon use", async () => {
    const fake = setup({ "update coupon": [] });

    const result = await submit("card");

    expect(result.error).toMatch(/coupon/i);
    expect(fake.find("select", "coupon")[0].locked).toBe(true);
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it("27: hides unexpected errors", async () => {
    vi.mocked(db.transaction).mockRejectedValue(new Error("secret sql"));
    const result = await submit("cod");
    expect(result.error).toBeTruthy();
    expect(result.error).not.toContain("secret");
  });

  it("N19: releases nothing when there are no unpaid orders", async () => {
    const fake = setup();
    await submit("card");
    expect(fake.find("update", "shop_order")).toEqual([]);
  });

  it("returns an error even if the cleanup also fails", async () => {
    setup();
    vi.mocked(stripe.checkout.sessions.create).mockImplementation(() => {
      vi.mocked(db.transaction).mockRejectedValue(new Error("db down"));
      return Promise.reject(new Error("secret")) as never;
    });

    const result = await submit("card");

    expect(result.error).toBeTruthy();
    expect(result.error).not.toMatch(/secret|db down/);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining(orderId),
      expect.anything(),
    );
  });
});
