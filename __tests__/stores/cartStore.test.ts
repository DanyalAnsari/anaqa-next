import { describe, it, expect, vi, beforeEach } from "vitest";
import { createCartStore } from "@/stores/cartStore";
import type { CartItemData } from "@/app/(store)/cart/_lib/types";

vi.mock("@/app/(store)/cart/actions", () => ({
  addToCart: vi.fn(),
  removeCartItem: vi.fn(),
  updateCartItemQuantity: vi.fn(),
  clearCart: vi.fn(),
  applyCoupon: vi.fn(),
  removeCoupon: vi.fn(),
}));

import {
  addToCart,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
} from "@/app/(store)/cart/actions";

const mockItem: CartItemData = {
  id: "cart-item-1",
  variantId: "c3333333-3333-4333-8333-333333333333",
  productId: "b2222222-2222-4222-8222-222222222222",
  sku: "ANQ-ABY-M",
  productName: "Silk Abaya",
  productSlug: "silk-abaya",
  productIsActive: true,
  price: 250,
  currentStock: 10,
  imageFilePath: "/images/abaya.jpg",
  imageAlt: "Silk Abaya",
  size: "M",
  quantity: 1,
};

describe("stores/cartStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    if (typeof localStorage !== "undefined") {
      localStorage.clear();
    }
  });

  it("initializes with default state", () => {
    const store = createCartStore();
    const state = store.getState();

    expect(state.items).toEqual([]);
    expect(state.isDrawerOpen).toBe(false);
    expect(state.couponCode).toBeNull();
    expect(state.status).toBe("idle");
    expect(state.error).toBeNull();
  });

  it("toggles drawer open and close", () => {
    const store = createCartStore();

    store.getState().openDrawer();
    expect(store.getState().isDrawerOpen).toBe(true);

    store.getState().closeDrawer();
    expect(store.getState().isDrawerOpen).toBe(false);
  });

  it("sets coupon code", () => {
    const store = createCartStore();

    store.getState().setCouponCode("RAMADAN20");
    expect(store.getState().couponCode).toBe("RAMADAN20");

    store.getState().setCouponCode(null);
    expect(store.getState().couponCode).toBeNull();
  });

  describe("addItem", () => {
    it("optimistically adds item and updates id upon success", async () => {
      vi.mocked(addToCart).mockResolvedValueOnce({
        success: true,
        itemId: "db-generated-id",
      });

      const store = createCartStore();
      const res = await store.getState().addItem(mockItem);

      expect(res.success).toBe(true);
      const state = store.getState();
      expect(state.status).toBe("idle");
      expect(state.items).toHaveLength(1);
      expect(state.items[0]?.id).toBe("db-generated-id");
    });

    it("increments quantity if item with same productId and size already exists", async () => {
      vi.mocked(addToCart).mockResolvedValue({
        success: true,
        itemId: "cart-item-1",
      });

      const store = createCartStore({
        items: [mockItem],
        isDrawerOpen: false,
        couponCode: null,
        status: "idle",
        error: null,
      });

      const res = await store.getState().addItem({ ...mockItem, quantity: 2 });
      expect(res.success).toBe(true);
      expect(store.getState().items[0]?.quantity).toBe(3);
    });

    it("rolls back state if server action fails", async () => {
      vi.mocked(addToCart).mockResolvedValueOnce({
        success: false,
        error: "Out of stock",
      });

      const store = createCartStore();
      const res = await store.getState().addItem(mockItem);

      expect(res.success).toBe(false);
      expect(res.error).toBe("Out of stock");
      expect(store.getState().items).toHaveLength(0);
      expect(store.getState().status).toBe("error");
    });
  });

  describe("removeItem", () => {
    it("removes item upon server success", async () => {
      vi.mocked(removeCartItem).mockResolvedValueOnce({ success: true });

      const store = createCartStore({
        items: [mockItem],
        isDrawerOpen: false,
        couponCode: null,
        status: "idle",
        error: null,
      });

      const res = await store.getState().removeItem("cart-item-1");
      expect(res.success).toBe(true);
      expect(store.getState().items).toHaveLength(0);
    });

    it("rolls back item upon failure", async () => {
      vi.mocked(removeCartItem).mockResolvedValueOnce({
        success: false,
        error: "Network error",
      });

      const store = createCartStore({
        items: [mockItem],
        isDrawerOpen: false,
        couponCode: null,
        status: "idle",
        error: null,
      });

      const res = await store.getState().removeItem("cart-item-1");
      expect(res.success).toBe(false);
      expect(store.getState().items).toHaveLength(1);
      expect(store.getState().status).toBe("error");
    });
  });

  describe("clearItems", () => {
    it("clears cart items and coupon upon server success", async () => {
      vi.mocked(clearCart).mockResolvedValueOnce({ success: true });

      const store = createCartStore({
        items: [mockItem],
        isDrawerOpen: false,
        couponCode: "SAVE10",
        status: "idle",
        error: null,
      });

      const res = await store.getState().clearItems();
      expect(res.success).toBe(true);
      expect(store.getState().items).toEqual([]);
      expect(store.getState().couponCode).toBeNull();
    });
  });

  describe("applyCoupon & removeCoupon actions", () => {
    it("applies coupon code successfully", async () => {
      vi.mocked(applyCoupon).mockResolvedValueOnce({ success: true });

      const store = createCartStore();
      const res = await store.getState().applyCoupon("welcome10");

      expect(res.success).toBe(true);
      expect(store.getState().couponCode).toBe("WELCOME10");
      expect(applyCoupon).toHaveBeenCalledWith("WELCOME10");
    });

    it("rejects empty coupon code", async () => {
      const store = createCartStore();
      const res = await store.getState().applyCoupon("   ");

      expect(res.success).toBe(false);
      expect(res.error).toBe("Please enter a coupon code");
      expect(applyCoupon).not.toHaveBeenCalled();
    });

    it("handles apply coupon server failure without changing couponCode", async () => {
      vi.mocked(applyCoupon).mockResolvedValueOnce({
        success: false,
        error: "Coupon expired",
      });

      const store = createCartStore({
        items: [],
        isDrawerOpen: false,
        couponCode: null,
        status: "idle",
        error: null,
      });

      const res = await store.getState().applyCoupon("EXPIRED10");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Coupon expired");
      expect(store.getState().couponCode).toBeNull();
      expect(store.getState().status).toBe("error");
    });

    it("removes coupon successfully", async () => {
      vi.mocked(removeCoupon).mockResolvedValueOnce({ success: true });

      const store = createCartStore({
        items: [],
        isDrawerOpen: false,
        couponCode: "SAVE10",
        status: "idle",
        error: null,
      });

      const res = await store.getState().removeCoupon();
      expect(res.success).toBe(true);
      expect(store.getState().couponCode).toBeNull();
      expect(removeCoupon).toHaveBeenCalled();
    });
  });
});
