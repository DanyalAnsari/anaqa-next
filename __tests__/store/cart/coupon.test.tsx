import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { createFakeDb } from "@/__tests__/__mocks__/fake-db";
import { CartClient } from "@/app/(store)/cart/_components/cart-client";
import { CouponForm } from "@/app/(store)/cart/_components/coupon-form";
import { applyCoupon, clearCart } from "@/app/(store)/cart/_lib/actions";
import { getCartData } from "@/app/(store)/cart/_lib/queries";
import { CartDrawer } from "@/components/shared/cart-drawer";
import { CartStoreProvider } from "@/components/providers/cart-store-provider";
import { db } from "@/database";
import { verifySession } from "@/lib/auth/dal";
import { formatPrice } from "@/lib/utils";
import { createCartStore, defaultInitialCartState } from "@/stores/cartStore";

vi.mock("@/lib/auth/dal", () => ({ verifySession: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/database", () => ({ db: {} }));

const userId = "11111111-1111-4111-8111-111111111111";
const id = "22222222-2222-4222-8222-222222222222";
const terms = {
  discountType: "percentage" as const,
  discountValue: 20,
  minimumPurchase: 0,
  maximumDiscount: null,
};
const couponRow = {
  id: "coupon-1",
  code: "SAVE20",
  discountType: "percentage",
  discountValue: "20.00",
  minimumPurchase: "100.00",
  maximumDiscount: null,
  usageLimit: 10,
  usedCount: 0,
  perUserLimit: 1,
};
const itemRow = {
  id,
  variantId: id,
  productId: id,
  sku: "SKU",
  size: "M",
  quantity: 2,
  price: "150.00",
  productName: "Abaya",
  productSlug: "abaya",
  productIsActive: true,
  currentStock: 5,
  variantImages: [],
};

function setup(rows: Record<string, unknown[]> = {}) {
  const fake = createFakeDb({
    "select cart": [{ id, couponCode: null }],
    "select cart_item": [itemRow],
    "select coupon": [couponRow],
    "update cart": [{ id }],
    ...rows,
  });
  Object.assign(db, fake.client);
  return fake;
}

beforeEach(() => {
  localStorage.clear();
  vi.mocked(verifySession).mockResolvedValue({
    isAuth: true,
    userId,
    role: null,
  });
});

describe("applyCoupon", () => {
  it("saves a usable coupon and returns its terms", async () => {
    const fake = setup();
    expect(await applyCoupon("SAVE20")).toEqual({
      success: true,
      data: { ...terms, minimumPurchase: 100 },
    });
    expect(fake.find("update", "cart")[0].values).toEqual({
      couponCode: "SAVE20",
    });
  });

  it("rejects a cart below the minimum purchase", async () => {
    const fake = setup({
      "select coupon": [{ ...couponRow, minimumPurchase: "500.00" }],
    });
    expect((await applyCoupon("SAVE20")).success).toBe(false);
    expect(fake.writes()).toEqual([]);
  });

  it("fails when there is no cart to update", async () => {
    setup({ "update cart": [] });
    expect((await applyCoupon("SAVE20")).success).toBe(false);
  });
});

describe("cart data", () => {
  it("14: uses the live product price", async () => {
    const fake = setup();
    await getCartData(userId);
    expect(fake.find("select", "cart_item")[0].fields?.price).toBe(
      "product.price",
    );
  });

  it("includes the terms of a usable coupon", async () => {
    setup({ "select cart": [{ id, couponCode: "SAVE20" }] });
    expect((await getCartData(userId)).coupon).toMatchObject({
      discountValue: 20,
    });
  });

  it("keeps the code but no terms for an unusable coupon", async () => {
    setup({
      "select cart": [{ id, couponCode: "SAVE20" }],
      "select coupon": [],
    });
    const data = await getCartData(userId);
    expect(data.couponCode).toBe("SAVE20");
    expect(data.coupon).toBeNull();
  });

  it("clearing the cart also clears its coupon", async () => {
    const fake = setup();
    await clearCart();
    expect(fake.find("update", "cart")[0].values).toEqual({ couponCode: null });
  });
});

describe("cart totals", () => {
  const state = {
    ...defaultInitialCartState,
    items: [
      { ...itemRow, price: 150, imageFilePath: null, imageAlt: "Abaya" },
    ],
    couponCode: "SAVE20",
    coupon: terms,
  };
  // 300 - 60 = 240, free shipping, 36 VAT
  const money = (value: number) => formatPrice(value).replace(/\s/g, " ");
  const total = money(276);

  it("includes the discount on the cart page", () => {
    render(
      <CartStoreProvider isAuthenticated initialState={state}>
        <CartClient isAuthenticated />
      </CartStoreProvider>,
    );
    expect(screen.getByText(total)).toBeInTheDocument();
    expect(screen.getByText(`-${money(60)}`)).toBeInTheDocument();
  });

  it("includes the discount in the drawer", () => {
    render(
      <CartStoreProvider
        isAuthenticated
        initialState={{ ...state, isDrawerOpen: true }}
      >
        <CartDrawer isAuthenticated />
      </CartStoreProvider>,
    );
    expect(screen.getByText(total)).toBeInTheDocument();
  });

  it("does not call an unusable coupon applied", () => {
    render(
      <CartStoreProvider
        isAuthenticated
        initialState={{ ...state, coupon: null }}
      >
        <CouponForm />
      </CartStoreProvider>,
    );
    expect(screen.getByText("SAVE20")).toBeInTheDocument();
    expect(screen.queryByText("Applied")).toBeNull();
    expect(screen.getByRole("button", { name: /remove/i })).toBeEnabled();
  });
});

describe("guests", () => {
  it("are told to sign in instead of seeing the coupon applied", async () => {
    vi.mocked(verifySession).mockResolvedValue({
      isAuth: false,
      userId: null,
      role: null,
    });
    setup();
    const store = createCartStore();
    let result;
    await act(async () => {
      result = await store.getState().applyCoupon("SAVE20");
    });
    expect(result).toEqual({
      success: false,
      error: "Sign in to use a coupon",
    });
    expect(store.getState().couponCode).toBeNull();
  });

  it("do not keep a code saved by an older version", () => {
    localStorage.setItem(
      "anaqa_cart",
      JSON.stringify({ state: { items: [], couponCode: "OLD" }, version: 0 }),
    );
    expect(createCartStore().getState().couponCode).toBeNull();
  });
});
