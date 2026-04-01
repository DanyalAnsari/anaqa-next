import { ReactNode } from "react";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { CartStoreProvider } from "./cart-store-provider";
import { getServerSession } from "@/lib/actions";
import { getCartData } from "@/database/data/cart";
import { defaultInitialCartState } from "@/stores/cartStore";

export async function Providers({ children }: { children: ReactNode }) {
	const session = getServerSession();
	const initialCart =
		!!session ?
			{ ...(await getCartData()), isDrawerOpen: false }
		:	defaultInitialCartState;
	return (
		<CartStoreProvider initialState={initialCart}>
			<ThemeProvider>{children}</ThemeProvider>;
		</CartStoreProvider>
	);
}
