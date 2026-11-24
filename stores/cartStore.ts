import type { CartItemData } from "@/app/(store)/cart/_lib/types";
import type { SyncCartInput } from "@/app/(store)/cart/_lib/validations";
import {
  addToCart,
  clearCart,
  removeCartItem,
  updateCartItemQuantity,
  syncLocalCartToDb,
  applyCoupon as serverApplyCoupon,
  removeCoupon as serverRemoveCoupon,
} from "@/app/(store)/cart/actions";
import { createStore } from "zustand/vanilla";
import { persist, createJSONStorage } from "zustand/middleware";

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
  applyCoupon: (code: string) => Promise<{ success: boolean; error?: string }>;
  removeCoupon: () => Promise<{ success: boolean; error?: string }>;
  addItem: (
    item: CartItemData,
  ) => Promise<{ success: boolean; error?: string }>;
  removeItem: (itemId: string) => Promise<{ success: boolean; error?: string }>;
  updateItemQuantity: (
    itemId: string,
    quantity: number,
  ) => Promise<{ success: boolean; error?: string }>;
  clearItems: () => Promise<{ success: boolean; error?: string }>;
  syncWithDb: () => Promise<{ success: boolean; error?: string }>;
  /** Drops an account's cart once it is signed out. */
  resetToGuest: () => void;
};

export type CartStore = CartState &
  CartActions & {
    /** The items are not saved to an account yet. */
    isGuest: boolean;
  };

export const defaultInitialCartState: CartState = {
  items: [],
  isDrawerOpen: false,
  couponCode: null,
  status: "idle",
  error: null,
};

export const createCartStore = (
  initState: CartState = defaultInitialCartState,
  isAuthenticated = false,
) => {
  let pendingSync: ReturnType<CartActions["syncWithDb"]> | null = null;

  return createStore<CartStore>()(
    persist(
      (set, get) => ({
        ...initState,
        isGuest: !isAuthenticated,
        setItems: (items) => set({ items }),
        openDrawer: () => set({ isDrawerOpen: true }),
        closeDrawer: () => set({ isDrawerOpen: false }),
        setCouponCode: (code) => set({ couponCode: code }),

        applyCoupon: async (code: string) => {
          const trimmed = code.trim().toUpperCase();
          if (!trimmed) {
            return { success: false, error: "Please enter a coupon code" };
          }
          const prevCoupon = get().couponCode;
          set({ status: "pending", error: null });

          const result = await serverApplyCoupon(trimmed);

          const isGuestAuthError =
            !result.success &&
            result.error?.toLowerCase().includes("sign in");

          if (result.success || isGuestAuthError) {
            set({ couponCode: trimmed, status: "idle" });
            return { success: true };
          }

          set({
            couponCode: prevCoupon,
            status: "error",
            error: result.error ?? "Failed to apply coupon",
          });
          return { success: false, error: result.error };
        },

        removeCoupon: async () => {
          const prevCoupon = get().couponCode;
          set({ status: "pending", error: null });

          const result = await serverRemoveCoupon();

          const isGuestAuthError =
            !result.success &&
            result.error?.toLowerCase().includes("sign in");

          if (result.success || isGuestAuthError) {
            set({ couponCode: null, status: "idle" });
            return { success: true };
          }

          set({
            couponCode: prevCoupon,
            status: "error",
            error: result.error ?? "Failed to remove coupon",
          });
          return { success: false, error: result.error };
        },

        addItem: async (newItem) => {
          const prevItems = get().items;
          set((state) => {
            const existing = state.items.find(
              (i) => (newItem.variantId && i.variantId === newItem.variantId) ||
                (i.productId === newItem.productId && i.size === newItem.size),
            );
            return {
              status: "pending",
              error: null,
              items: existing
                ? state.items.map((i) =>
                    (newItem.variantId && i.variantId === newItem.variantId) ||
                    (i.productId === newItem.productId && i.size === newItem.size)
                      ? { ...i, quantity: i.quantity + newItem.quantity }
                      : i,
                  )
                : [...state.items, newItem],
            };
          });

          const result = newItem.variantId
            ? await addToCart(newItem.variantId, newItem.quantity)
            : await addToCart(newItem.productId, newItem.size, newItem.quantity);

          const isGuestAuthError =
            !result.success &&
            result.error?.toLowerCase().includes("sign in");

          if (result.success || isGuestAuthError) {
            const dbId = result.success ? result.itemId : undefined;
            set((state) => ({
              status: "idle",
              items: state.items.map((i) =>
                (newItem.variantId && i.variantId === newItem.variantId) ||
                (i.productId === newItem.productId && i.size === newItem.size)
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

          const isGuestAuthError =
            !result.success &&
            result.error?.toLowerCase().includes("sign in");

          if (result.success || isGuestAuthError) {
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

          const isGuestAuthError =
            !result.success &&
            result.error?.toLowerCase().includes("sign in");

          if (result.success || isGuestAuthError) {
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

          const isGuestAuthError =
            !result.success &&
            result.error?.toLowerCase().includes("sign in");

          if (result.success || isGuestAuthError) {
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

        syncWithDb: () => {
          const sync = async () => {
            // Only guest items are pushed; an account's cart lives in the DB
            const { items, isGuest } = get();
            const payload: SyncCartInput["items"] = isGuest
              ? items.map((i) => ({
                  variantId: i.variantId,
                  productId: i.productId,
                  size: i.size as SyncCartInput["items"][number]["size"],
                  quantity: i.quantity,
                }))
              : [];

            try {
              const res = await syncLocalCartToDb(payload);
              if (!res.success) return { success: false, error: res.error };
              if (!res.data) return { success: false };
              set({
                items: res.data.items,
                couponCode: res.data.couponCode,
                isGuest: false,
                status: "idle",
              });
              return { success: true };
            } catch (error) {
              console.error("Cart sync failed:", error);
              return { success: false, error: "Failed to sync cart" };
            }
          };

          // Sign-in and the provider may both ask at the same time
          pendingSync ??= sync().finally(() => {
            pendingSync = null;
          });
          return pendingSync;
        },

        resetToGuest: () =>
          set({
            items: [],
            couponCode: null,
            isGuest: true,
            status: "idle",
            error: null,
          }),
      }),
      {
        name: "anaqa_cart",
        storage: createJSONStorage(() =>
          typeof window !== "undefined"
            ? window.localStorage
            : {
                getItem: () => null,
                setItem: () => {},
                removeItem: () => {},
              },
        ),
        partialize: (state) => ({
          items: state.items,
          couponCode: state.couponCode,
          isGuest: state.isGuest,
        }),
        merge: (persistedState: unknown, currentState: CartStore) => {
          const persistedObj =
            persistedState && typeof persistedState === "object"
              ? (persistedState as {
                  items?: CartItemData[];
                  couponCode?: string | null;
                  isGuest?: boolean;
                })
              : null;
          const persistedItems: CartItemData[] = persistedObj?.items ?? [];
          // Carts saved before the marker existed count as guest carts only
          // while signed out
          const usePersisted = isAuthenticated
            ? persistedObj?.isGuest === true && persistedItems.length > 0
            : persistedObj?.isGuest !== false;
          if (!usePersisted) return currentState;

          if (!currentState.items.length) {
            return {
              ...currentState,
              isGuest: true,
              items: persistedItems,
              couponCode: persistedObj?.couponCode ?? currentState.couponCode,
            };
          }
          const merged = [...currentState.items];
          for (const pItem of persistedItems) {
            const exists = merged.some(
              (m) =>
                (pItem.variantId && m.variantId === pItem.variantId) ||
                (m.productId === pItem.productId && m.size === pItem.size),
            );
            if (!exists) {
              merged.push(pItem);
            }
          }
          return {
            ...currentState,
            isGuest: true,
            items: merged,
            couponCode:
              currentState.couponCode ?? persistedObj?.couponCode ?? null,
          };
        },
      },
    ),
  );
};
