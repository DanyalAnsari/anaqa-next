import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeDb } from "@/__tests__/__mocks__/fake-db";
import { updateOrderStatus } from "@/app/admin/orders/_lib/actions";
import { db } from "@/database";
import { stripe } from "@/lib/stripe";

vi.mock("@/lib/auth/server", () => ({ requireAdmin: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/stripe", () => ({
  stripe: { refunds: { create: vi.fn() } },
}));
vi.mock("@/database", () => ({
  db: { select: vi.fn(), transaction: vi.fn() },
}));

const orderId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
const paidCardOrder = {
  id: orderId,
  status: "confirmed",
  paymentMethod: "card",
  paymentStatus: "paid",
  stripePaymentIntentId: "pi_1",
  couponCode: "SAVE20",
  userId: "user-a",
};

function setup(order: Record<string, unknown>, overrides = {}) {
  const fake = createFakeDb({
    "select shop_order": [order],
    "update shop_order": [order],
    "select order_item": [{ productVariantId: "variant-1", quantity: 2 }],
    "update product_variant": [{ productId: "product-1" }],
    "select coupon": [{ id: "coupon-1" }],
    "select coupon_usage": [{ id: "usage-a" }],
    ...overrides,
  });
  vi.mocked(db.select).mockImplementation(fake.client.select as never);
  vi.mocked(db.transaction).mockImplementation((async (
    run: (tx: unknown) => unknown,
  ) => run(fake.client)) as never);
  return fake;
}

const cancel = () => updateOrderStatus({ orderId, status: "cancelled" });

describe("order cancellation", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(stripe.refunds.create).mockResolvedValue({
      status: "succeeded",
    } as never);
  });

  it("restores stock and soldCount once", async () => {
    const { find } = setup(paidCardOrder);

    expect((await cancel()).success).toBe(true);

    expect(find("update", "product_variant")).toHaveLength(1);
    expect(Object.keys(find("update", "product")[0].values!)).toEqual(
      expect.arrayContaining(["totalStock", "soldCount"]),
    );
    expect(find("insert", "order_status_history")).toHaveLength(1);
  });

  it("N1: deletes only one usage row, owned by the order's user", async () => {
    const { find } = setup(paidCardOrder);

    await cancel();

    expect(find("select", "coupon_usage")[0]?.where?.params).toEqual([
      "coupon-1",
      "user-a",
    ]);
    const deletes = find("delete", "coupon_usage");
    expect(deletes).toHaveLength(1);
    expect(deletes[0].where?.params).toEqual(["usage-a"]);
  });

  it("N2: changes nothing when the refund fails", async () => {
    const { writes } = setup(paidCardOrder);
    vi.mocked(stripe.refunds.create).mockRejectedValue(new Error("secret"));

    const result = await cancel();

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).not.toContain("secret");
    expect(writes()).toEqual([]);
  });

  it("N2: changes nothing when Stripe reports a failed refund", async () => {
    const { writes } = setup(paidCardOrder);
    vi.mocked(stripe.refunds.create).mockResolvedValue({
      status: "failed",
    } as never);

    expect((await cancel()).success).toBe(false);
    expect(writes()).toEqual([]);
  });

  it("N2: treats an already refunded charge as success", async () => {
    const { find } = setup(paidCardOrder);
    vi.mocked(stripe.refunds.create).mockRejectedValue(
      Object.assign(new Error("already"), { code: "charge_already_refunded" }),
    );

    expect((await cancel()).success).toBe(true);
    expect(find("update", "shop_order")[0].values).toMatchObject({
      status: "cancelled",
      paymentStatus: "refunded",
    });
  });

  it("N2: refuses a paid card order with no payment intent", async () => {
    const { writes } = setup({ ...paidCardOrder, stripePaymentIntentId: null });

    expect((await cancel()).success).toBe(false);
    expect(writes()).toEqual([]);
  });

  it("N2: logs a refund whose database update then fails", async () => {
    setup(paidCardOrder, { "update shop_order": [] });

    expect((await cancel()).success).toBe(false);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining(orderId),
      expect.anything(),
    );
  });

  it("does not refund an unpaid order", async () => {
    const { find } = setup({
      ...paidCardOrder,
      status: "pending",
      paymentStatus: "pending",
      stripePaymentIntentId: null,
    });

    expect((await cancel()).success).toBe(true);
    expect(stripe.refunds.create).not.toHaveBeenCalled();
    expect(find("update", "shop_order")[0].values).not.toHaveProperty(
      "paymentStatus",
    );
  });

  it("N6: reads the order under a row lock", async () => {
    const { find } = setup(paidCardOrder);

    await cancel();

    expect(find("select", "shop_order")[0].locked).toBe(true);
  });

  it("N6: touches nothing else when the order already changed", async () => {
    const { find, writes } = setup(paidCardOrder, { "update shop_order": [] });

    expect((await cancel()).success).toBe(false);

    expect(find("update", "shop_order")[0].where?.params).toEqual(
      expect.arrayContaining([orderId, "confirmed", "paid"]),
    );
    expect(writes()).toHaveLength(1);
  });

  it("N6: normal updates are conditional on the current status", async () => {
    const { find } = setup(paidCardOrder, { "update shop_order": [] });

    const result = await updateOrderStatus({ orderId, status: "processing" });

    expect(result.success).toBe(false);
    expect(find("update", "shop_order")[0].where?.params).toEqual([
      orderId,
      "confirmed",
    ]);
    expect(find("insert", "order_status_history")).toEqual([]);
  });
});
