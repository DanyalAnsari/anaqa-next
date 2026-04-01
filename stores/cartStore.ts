import { CartItemData } from "@/database/data/cart";
import { createStore } from "zustand/vanilla";

export type CartState = {
	items: CartItemData[];
	isDrawerOpen: boolean;
	couponCode: null | string;
};
export type CartActions = {
	setItems: (items: CartItemData[]) => void;
	openDrawer: () => void;
	closeDrawer: () => void;
	addItem: (item: CartItemData) => void;
	removeItem: (itemId: string) => void;
	updateItemQuantity: (itemId: string, quantity: number) => void;
	clearItems: () => void;
	setCouponCode: (code: string | null) => void;
};

export type CartStore = CartState & CartActions;

export const defaultInitialCartState: CartState = {
	items: [],
	isDrawerOpen: false,
	couponCode: null,
};

export const createCartStore = (
	initState: CartState = defaultInitialCartState,
) => {
	return createStore<CartStore>()((set) => ({
		...initState,
		setItems: (items) => set({ items }),
		openDrawer: () => set({ isDrawerOpen: true }),
		closeDrawer: () => set({ isDrawerOpen: false }),
		addItem: (newItem) =>
			set((state) => {
				const existing = state.items.find((i) => i.id === newItem.id);
				if (existing) {
					return {
						items: state.items.map((i) =>
							i.id === newItem.id ?
								{ ...i, quantity: i.quantity + newItem.quantity }
							:	i,
						),
					};
				}
				return { items: [...state.items, newItem] };
			}),
		removeItem: (itemId) =>
			set((state) => ({
				items: state.items.filter((i) => i.id !== itemId),
			})),
		updateItemQuantity: (itemId, quantity) =>
			set((state) => ({
				items:
					quantity <= 0 ?
						state.items.filter((i) => i.id !== itemId)
					:	state.items.map((i) => (i.id === itemId ? { ...i, quantity } : i)),
			})),
		clearItems: () => set({ items: [], couponCode: null }),
		setCouponCode: (code) => set({ couponCode: code }),
	}));
};
