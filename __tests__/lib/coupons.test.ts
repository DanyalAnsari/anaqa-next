import { describe, expect, it } from "vitest";
import { createFakeDb } from "@/__tests__/__mocks__/fake-db";
import { calculateOrderTotals } from "@/lib/checkout";
import { calculateDiscount } from "@/lib/coupons/discount";
import { getUsableCoupon } from "@/lib/coupons/validate";

const terms = {
  discountType: "percentage" as const,
  discountValue: 20,
  minimumPurchase: 0,
  maximumDiscount: null,
};
const row = {
  id: "coupon-1",
  code: "SAVE20",
  usageLimit: 10,
  usedCount: 0,
  perUserLimit: 1,
};

describe("calculateDiscount", () => {
  it.each([
    [terms, 300, 60],
    [{ ...terms, maximumDiscount: 50 }, 300, 50],
    [{ ...terms, minimumPurchase: 301 }, 300, 0],
    [{ ...terms, minimumPurchase: 300 }, 300, 60],
    [{ ...terms, discountType: "fixed" as const }, 300, 20],
    [{ ...terms, discountType: "fixed" as const, discountValue: 500 }, 300, 300],
    [{ ...terms, discountValue: 15 }, 99.99, 15],
    [null, 300, 0],
  ])("%j on %d gives %d", (coupon, subtotal, expected) => {
    expect(calculateDiscount(coupon, subtotal)).toBe(expected);
  });

  it("keeps the total equal to its rounded parts", () => {
    for (const subtotal of [0.1, 33.33, 99.99, 123.45, 200.07]) {
      const discount = calculateDiscount({ ...terms, discountValue: 7 }, subtotal);
      const { shipping, tax, total } = calculateOrderTotals(subtotal, discount);
      const halalas = [subtotal, shipping, tax].reduce(
        (sum, value) => sum + Math.round(value * 100),
        -Math.round(discount * 100),
      );
      expect(Math.round(total * 100)).toBe(halalas);
    }
  });
});

describe("getUsableCoupon", () => {
  const check = (rows: Record<string, unknown[]>, lock = false) => {
    const fake = createFakeDb({ "select coupon": [row], ...rows });
    return {
      fake,
      result: getUsableCoupon(fake.client as never, {
        code: "SAVE20",
        userId: "user-a",
        lock,
      }),
    };
  };

  it("returns a valid coupon", async () => {
    await expect(check({}).result).resolves.toMatchObject({ id: "coupon-1" });
  });

  it("rejects an unknown or inactive coupon", async () => {
    await expect(check({ "select coupon": [] }).result).rejects.toThrow(
      /coupon/i,
    );
  });

  it("rejects a coupon over its total limit", async () => {
    await expect(
      check({ "select coupon": [{ ...row, usedCount: 10 }] }).result,
    ).rejects.toThrow(/limit/i);
  });

  it("rejects a coupon over its per-user limit", async () => {
    await expect(
      check({ "select coupon_usage": [{ id: "usage-1" }] }).result,
    ).rejects.toThrow(/already used/i);
  });

  it("ignores uses held by the customer's own unpaid order", async () => {
    await expect(
      check({
        "select coupon": [{ ...row, usedCount: 10 }],
        "select coupon_usage": [{ id: "usage-1" }],
        "select shop_order": [{ id: "unpaid" }],
      }).result,
    ).resolves.toMatchObject({ id: "coupon-1" });
  });

  it("locks the coupon only when asked", async () => {
    const locked = check({}, true);
    await locked.result;
    expect(locked.fake.find("select", "coupon")[0].locked).toBe(true);

    const unlocked = check({});
    await unlocked.result;
    expect(unlocked.fake.find("select", "coupon")[0].locked).toBeUndefined();
  });
});
