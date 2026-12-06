import "server-only";

import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/database";
import { address, orderItem, shopOrder } from "@/database/schemas";
import { getCartData } from "@/app/(store)/cart/_lib/queries";
import { uuidSchema } from "@/lib/validations/common";
import {
	serializeCheckoutConfirmation,
	type CheckoutConfirmationDTO,
} from "./dto";

export async function getCheckoutData(userId: string) {
	const [cartData, addresses] = await Promise.all([
		getCartData(userId),
		db
			.select()
			.from(address)
			.where(eq(address.userId, userId))
			.orderBy(desc(address.isDefault), asc(address.createdAt)),
	]);

	return { cartData, addresses };
}

export async function getOrderConfirmation(
	orderId: string,
	userId: string,
): Promise<CheckoutConfirmationDTO | null> {
	if (!uuidSchema.safeParse(orderId).success) return null;

	const [order] = await db
		.select()
		.from(shopOrder)
		.where(and(eq(shopOrder.id, orderId), eq(shopOrder.userId, userId)))
		.limit(1);

	if (!order) return null;

	const items = await db
		.select()
		.from(orderItem)
		.where(eq(orderItem.orderId, orderId));

	return serializeCheckoutConfirmation({
		...order,
		items,
	});
}
