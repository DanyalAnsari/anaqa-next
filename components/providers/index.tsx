import { ReactNode } from "react";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartStoreProvider } from "./cart-store-provider";
import { getServerSession } from "@/lib/auth/server";
import { getCartData } from "@/database/data/cart";
import { defaultInitialCartState } from "@/stores/cartStore";

export async function Providers({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  const cartData = await getCartData(session?.user?.id);
  const initialCart = {
    ...defaultInitialCartState,
    items: cartData.items,
    couponCode: cartData.couponCode,
  };
  return (
    <CartStoreProvider initialState={initialCart}>
      <ThemeProvider>
        <TooltipProvider delayDuration={150}>{children}</TooltipProvider>
      </ThemeProvider>
    </CartStoreProvider>
  );
}
