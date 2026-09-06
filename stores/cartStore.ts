import type { CartItemData } from "@/app/(store)/cart/_lib/types";
import {
  addToCart,
  clearCart,
  removeCartItem,
  updateCartItemQuantity,
} from "@/app/(store)/cart/actions";
import { createStore } from "zustand/vanilla";

export type CartStatus = "idle" | "pending" | "error";

export type CartState = {
  items: CartItemData[];
  isDrawerOpen: boolean;
  couponCode: null | string;
  status: CartStatus;
  error: string | null;
};

export type CartActions = {
  setItems: (items: CartItemData[]) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  setCouponCode: (code: string | null) => void;
  addItem: (
    item: CartItemData,
  ) => Promise<{ success: boolean; error?: string }>;
  removeItem: (itemId: string) => Promise<{ success: boolean; error?: string }>;
  updateItemQuantity: (
    itemId: string,
    quantity: number,
  ) => Promise<{ success: boolean; error?: string }>;
  clearItems: () => Promise<{ success: boolean; error?: string }>;
};

export type CartStore = CartState & CartActions;

export const defaultInitialCartState: CartState = {
  items: [],
  isDrawerOpen: false,
  couponCode: null,
  status: "idle",
  error: null,
};

export const createCartStore = (
  initState: CartState = defaultInitialCartState,
) => {
  return createStore<CartStore>()((set, get) => ({
    ...initState,
    setItems: (items) => set({ items }),
    openDrawer: () => set({ isDrawerOpen: true }),
    closeDrawer: () => set({ isDrawerOpen: false }),
    setCouponCode: (code) => set({ couponCode: code }),

    addItem: async (newItem) => {
      const prevItems = get().items;
      set((state) => {
        const existing = state.items.find(
          (i) => i.productId === newItem.productId && i.size === newItem.size,
        );
        return {
          status: "pending",
          error: null,
          items: existing
            ? state.items.map((i) =>
                i.productId === newItem.productId && i.size === newItem.size
                  ? { ...i, quantity: i.quantity + newItem.quantity }
                  : i,
              )
            : [...state.items, newItem],
        };
      });

      const result = await addToCart(
        newItem.productId,
        newItem.size,
        newItem.quantity,
      );

      if (result.success) {
        const dbId = result.itemId;
        set((state) => ({
          status: "idle",
          items: state.items.map((i) =>
            i.productId === newItem.productId && i.size === newItem.size
              ? { ...i, id: dbId ?? i.id }
              : i,
          ),
        }));
        return { success: true };
      }

      set({
        items: prevItems,
        status: "error",
        error: result.error ?? "Failed to add item",
      });
      return { success: false, error: result.error ?? "Failed to add item" };
    },

    removeItem: async (itemId) => {
      const prevItems = get().items;

      set((state) => ({
        status: "pending",
        error: null,
        items: state.items.filter((i) => i.id !== itemId),
      }));

      const result = await removeCartItem(itemId);

      if (result.success) {
        set({ status: "idle" });
        return { success: true };
      }

      set({
        items: prevItems,
        status: "error",
        error: result.error ?? "Failed to remove item",
      });

      return { success: false, error: result.error };
    },

    updateItemQuantity: async (itemId, quantity) => {
      const prevItems = get().items;

      set((state) => ({
        status: "pending",
        error: null,
        items:
          quantity <= 0
            ? state.items.filter((i) => i.id !== itemId)
            : state.items.map((i) =>
                i.id === itemId ? { ...i, quantity } : i,
              ),
      }));

      const result = await updateCartItemQuantity(itemId, quantity);

      if (result.success) {
        set({ status: "idle" });
        return { success: true };
      }

      set({
        items: prevItems,
        status: "error",
        error: result.error ?? "Failed to update item",
      });

      return { success: false, error: result.error };
    },

    clearItems: async () => {
      const prevItems = get().items;
      const prevCoupon = get().couponCode;

      set({
        items: [],
        couponCode: null,
        status: "pending",
        error: null,
      });

      const result = await clearCart();

      if (result.success) {
        set({ status: "idle" });
        return { success: true };
      }

      set({
        items: prevItems,
        couponCode: prevCoupon,
        status: "error",
        error: result.error ?? "Failed to clear cart",
      });

      return { success: false, error: result.error };
    },
  }));
};
