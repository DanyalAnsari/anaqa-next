import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/webhooks/stripe/route";
import { createFakeDb } from "@/__tests__/__mocks__/fake-db";
import { db } from "@/database";
import { sendOrderConfirmationEmail } from "@/lib/mail";
import { stripe } from "@/lib/stripe";

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers({ "stripe-signature": "sig" })),
}));
vi.mock("@/lib/mail", () => ({ sendOrderConfirmationEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({
  stripe: {
    webhooks: { constructEvent: vi.fn() },
    refunds: { create: vi.fn() },
  },
}));
vi.mock("@/database", () => ({
  db: {
    select: vi.fn(),
    update: vi.fn(),
    insert: vi.fn(),
    transaction: vi.fn(),
  },
}));

const orderId = "33333333-3333-4333-8333-333333333333";
const pendingOrder = {
  id: orderId,
  orderNumber: "ORD-1",
  status: "pending",
  paymentStatus: "pending",
  userId: "user-a",
  couponCode: "SAVE20",
};

function setup(order: Record<string, unknown> | null) {
  const fake = createFakeDb({
    "select shop_order": order ? [order] : [],
    "update shop_order": order ? [order] : [],
    "select order_item": [{ productVariantId: "variant-1", quantity: 2 }],
    "select cart": [{ id: "cart-1" }],
    "select user": [{ email: "test@example.com" }],
    "update product_variant": [{ productId: "product-1" }],
  });
  Object.assign(db, fake.client);
  vi.mocked(db.transaction).mockImplementation((async (
    run: (tx: unknown) => unknown,
  ) => run(fake.client)) as never);
  return fake;
}

function send(type: string, object: Record<string, unknown>) {
  vi.mocked(stripe.webhooks.constructEvent).mockReturnValue({
    type,
    data: { object },
  } as never);
  return POST(new Request("http://localhost", { method: "POST", body: "{}" }));
}

const pay = () =>
  send("checkout.session.completed", {
    id: "cs_1",
    metadata: { orderId },
    payment_status: "paid",
    payment_intent: "pi_1",
  });
const expire = () =>
  send("checkout.session.expired", { id: "cs_1", metadata: { orderId } });
const fail = () =>
  send("payment_intent.payment_failed", { id: "pi_1", metadata: { orderId } });

describe("Stripe webhook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(sendOrderConfirmationEmail).mockResolvedValue();
    vi.mocked(stripe.refunds.create).mockResolvedValue({
      status: "succeeded",
    } as never);
  });

  describe("payment succeeded", () => {
    it("confirms the order under a lock and removes ordered cart items", async () => {
      const fake = setup(pendingOrder);

      expect((await pay()).status).toBe(200);

      expect(fake.find("select", "shop_order")[0].locked).toBe(true);
      expect(fake.find("update", "shop_order")[0].values).toMatchObject({
        status: "confirmed",
        paymentStatus: "paid",
        stripePaymentIntentId: "pi_1",
      });
      expect(fake.find("delete", "cart_item")[0].where?.params).toEqual([
        "cart-1",
        "variant-1",
        2,
      ]);
      expect(fake.find("update", "cart_item")[0].where?.params).toEqual([
        "cart-1",
        "variant-1",
        2,
      ]);
      expect(fake.find("update", "cart")[0].where?.params).toEqual([
        "cart-1",
        "SAVE20",
      ]);
      expect(sendOrderConfirmationEmail).toHaveBeenCalledOnce();
    });

    it("accepts a retry after a declined card", async () => {
      const fake = setup({ ...pendingOrder, paymentStatus: "failed" });
      await pay();
      expect(fake.find("update", "shop_order")[0].values).toMatchObject({
        paymentStatus: "paid",
      });
    });

    it("keeps the status of an order an admin already advanced", async () => {
      const fake = setup({ ...pendingOrder, status: "processing" });
      await pay();
      expect(fake.find("update", "shop_order")[0].values).toMatchObject({
        status: "processing",
        paymentStatus: "paid",
      });
    });

    it("ignores duplicates", async () => {
      const fake = setup({
        ...pendingOrder,
        status: "confirmed",
        paymentStatus: "paid",
      });

      expect((await pay()).status).toBe(200);
      expect(fake.writes()).toEqual([]);
      expect(sendOrderConfirmationEmail).not.toHaveBeenCalled();
    });

    it("ignores an unknown order", async () => {
      const fake = setup(null);
      expect((await pay()).status).toBe(200);
      expect(fake.writes()).toEqual([]);
    });
  });

  describe("N4: payment for a cancelled order", () => {
    const cancelled = { ...pendingOrder, status: "cancelled" };

    it("refunds it without confirming or emailing", async () => {
      const fake = setup(cancelled);

      expect((await pay()).status).toBe(200);

      expect(stripe.refunds.create).toHaveBeenCalledWith({
        payment_intent: "pi_1",
      });
      const { values } = fake.find("update", "shop_order")[0];
      expect(values).toMatchObject({
        paymentStatus: "refunded",
        stripePaymentIntentId: "pi_1",
      });
      expect(values).not.toHaveProperty("status");
      expect(fake.find("delete", "cart_item")).toEqual([]);
      expect(sendOrderConfirmationEmail).not.toHaveBeenCalled();
    });

    it("returns 500 and saves nothing when the refund fails", async () => {
      const fake = setup(cancelled);
      vi.mocked(stripe.refunds.create).mockRejectedValue(new Error("down"));

      expect((await pay()).status).toBe(500);
      expect(fake.writes()).toEqual([]);
    });

    it("does not refund twice", async () => {
      const fake = setup({ ...cancelled, paymentStatus: "refunded" });

      expect((await pay()).status).toBe(200);
      expect(stripe.refunds.create).not.toHaveBeenCalled();
      expect(fake.writes()).toEqual([]);
    });
  });

  describe("N3: session expired", () => {
    it("cancels a pending order and restores stock", async () => {
      const fake = setup(pendingOrder);

      expect((await expire()).status).toBe(200);

      expect(fake.find("update", "shop_order")[0].values).toMatchObject({
        status: "cancelled",
        paymentStatus: "failed",
      });
      expect(fake.find("update", "product_variant")).toHaveLength(1);
    });

    it.each([
      { status: "confirmed", paymentStatus: "paid" },
      { status: "cancelled", paymentStatus: "failed" },
      { status: "confirmed", paymentStatus: "pending" },
    ])("ignores $status / $paymentStatus", async (state) => {
      const fake = setup({ ...pendingOrder, ...state });
      expect((await expire()).status).toBe(200);
      expect(fake.writes()).toEqual([]);
    });
  });

  describe("payment failed", () => {
    it("only updates pending, unpaid orders", async () => {
      const fake = setup(pendingOrder);

      await fail();

      expect(fake.find("update", "shop_order")[0].where?.params).toEqual([
        orderId,
        "pending",
        "paid",
      ]);
      expect(fake.find("insert", "order_status_history")).toHaveLength(1);
    });

    it("adds no history when nothing was updated", async () => {
      const fake = setup(null);
      expect((await fail()).status).toBe(200);
      expect(fake.find("insert", "order_status_history")).toEqual([]);
    });
  });
});
