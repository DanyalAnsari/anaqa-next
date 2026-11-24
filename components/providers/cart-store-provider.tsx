"use client";

import {
  type ReactNode,
  createContext,
  useState,
  useContext,
  useEffect,
  useRef,
} from "react";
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
    createCartStore(initialState ?? defaultInitialCartState),
  );

  const syncedRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || syncedRef.current) return;

    // Check if there are local guest items needing sync
    const currentItems = store.getState().items;
    const hasClientTempItems = currentItems.some((i) =>
      i.id.includes("-") && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(i.id),
    );

    if (hasClientTempItems || (currentItems.length > 0 && (!initialState?.items || initialState.items.length === 0))) {
      syncedRef.current = true;
      store.getState().syncWithDb();
    }
  }, [isAuthenticated, store, initialState]);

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

export const useIsItemInCart = (itemId: string) =>
  useCartStore((s) => s.items.some((i) => i.id === itemId));
