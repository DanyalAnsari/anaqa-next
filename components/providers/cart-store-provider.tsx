"use client";

import { type ReactNode, createContext, useState, useContext } from "react";
import { useStore } from "zustand";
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

export interface CartStoreProviderProps {
  children: ReactNode;
  initialState?: CartState;
}

export const CartStoreProvider = ({
  children,
  initialState,
}: CartStoreProviderProps) => {
  const [store] = useState(() =>
    createCartStore(initialState ?? defaultInitialCartState),
  );

  return (
    <CartStoreContext.Provider value={store}>
      {children}
    </CartStoreContext.Provider>
  );
};

export const useCartStore = <T,>(selector: (store: CartStore) => T): T => {
  const cartStoreContext = useContext(CartStoreContext);
  if (!cartStoreContext) {
    throw new Error(`useCartStore must be used within CartStoreProvider`);
  }

  return useStore(cartStoreContext, selector);
};

export const useCartItemsCount = () =>
  useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

export const useCartSubtotal = () =>
  useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
  );

export const useIsItemInCart = (itemId: string) =>
  useCartStore((s) => s.items.some((i) => i.id === itemId));
