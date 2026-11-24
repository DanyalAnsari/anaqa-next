import { ReactNode } from "react";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartStoreProvider } from "./cart-store-provider";
import { verifySession } from "@/lib/auth/dal";
import { getCartData } from "@/app/(store)/cart/_lib/queries";
import { defaultInitialCartState } from "@/stores/cartStore";

export async function Providers({ children }: { children: ReactNode }) {
	const { userId, isAuth } = await verifySession();
	const cartData = await getCartData(userId ?? undefined);
	const initialCart = {
		...defaultInitialCartState,
		items: cartData.items,
		couponCode: cartData.couponCode,
		coupon: cartData.coupon,
	};
	return (
		<CartStoreProvider initialState={initialCart} isAuthenticated={isAuth}>
			<ThemeProvider>
				<TooltipProvider delayDuration={150}>{children}</TooltipProvider>
			</ThemeProvider>
		</CartStoreProvider>
	);
}
