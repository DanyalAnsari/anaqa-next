"use client";

import { useEffect, useRef } from "react";
import { useCartStore } from "@/components/providers/cart-store-provider";
import type { CartDTO } from "@/app/(store)/cart/_lib/dto";

export function SyncCartState({ cart }: { cart: CartDTO }) {
  const setItems = useCartStore((s) => s.setItems);
  const setCouponCode = useCartStore((s) => s.setCouponCode);
  const syncedRef = useRef(false);

  useEffect(() => {
    if (syncedRef.current) return;
    syncedRef.current = true;
    setItems(cart.items);
    setCouponCode(cart.couponCode, cart.coupon);
  }, [cart, setItems, setCouponCode]);

  return null;
}
