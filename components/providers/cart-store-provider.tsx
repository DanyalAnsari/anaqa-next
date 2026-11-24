"use client";

import {
  type ReactNode,
  createContext,
  useState,
  useContext,
  useEffect,
} from "react";
import { useStore } from "zustand";
import { calculateDiscount } from "@/lib/coupons/discount";
import {
  CartState,
  CartStore,
  createCartStore,
  defaultInitialCartState,
} from "@/stores/cartStore";

export type CartStoreApi = ReturnType<typeof createCartStore>;

export const CartStoreContext = createContext<CartStoreApi | undefined>(
  undefined,
);
const fallbackCartStore = createCartStore();

export interface CartStoreProviderProps {
  children: ReactNode;
  initialState?: CartState;
  isAuthenticated?: boolean;
}

export const CartStoreProvider = ({
  children,
  initialState,
  isAuthenticated = false,
}: CartStoreProviderProps) => {
  const [store] = useState(() =>
    createCartStore(initialState ?? defaultInitialCartState, isAuthenticated),
  );

  useEffect(() => {
    const { isGuest, syncWithDb, resetToGuest } = store.getState();
    if (!isAuthenticated) {
      if (!isGuest) resetToGuest();
    } else if (isGuest) {
      syncWithDb();
    } else {
      // Overwrite any older saved cart, so it cannot return later
      store.setState({ isGuest: false });
    }
  }, [isAuthenticated, store]);

  return (
    <CartStoreContext.Provider value={store}>
      {children}
    </CartStoreContext.Provider>
  );
};

export const useCartStore = <T,>(
  selector: (store: CartStore) => T,
  defaultValue?: T,
): T => {
  const cartStoreContext = useContext(CartStoreContext);
  const selectedValue = useStore(
    cartStoreContext ?? fallbackCartStore,
    selector,
  );

  if (!cartStoreContext) {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`useCartStore must be used within CartStoreProvider`);
  }

  return selectedValue;
};

export const useCartItemsCount = () =>
  useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

export const useCartSubtotal = () =>
  useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
  );

export const useCartDiscount = () => {
  const subtotal = useCartSubtotal();
  const coupon = useCartStore((s) => s.coupon);
  return calculateDiscount(coupon, subtotal);
};

export const useIsItemInCart = (itemId: string) =>
  useCartStore((s) => s.items.some((i) => i.id === itemId));
