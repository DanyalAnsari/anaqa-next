import "server-only";

import { db } from "@/database";
import { waitlist, product, user } from "@/database/schemas";
import { eq, desc, count, and } from "drizzle-orm";

export interface WaitlistItem {
	id: string;
	email: string;
	userName: string | null;
	productName: string;
	productId: string;
	variantSize: string;
	notified: boolean;
	notifiedAt: Date | null;
	createdAt: Date;
}

export interface WaitlistFilters {
	status?: "all" | "pending" | "notified";
	page?: number;
	pageSize?: number;
}

export async function getWaitlist(filters: WaitlistFilters = {}) {
	const { status = "all", page = 1, pageSize = 20 } = filters;

	const conditions = [];
	if (status === "pending") conditions.push(eq(waitlist.notified, false));
	if (status === "notified") conditions.push(eq(waitlist.notified, true));
	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

	const [{ total }] = await db
		.select({ total: count() })
		.from(waitlist)
		.where(whereClause);

	const items = await db
		.select({
			id: waitlist.id,
			email: waitlist.email,
			userId: waitlist.userId,
			productId: waitlist.productId,
			variantSize: waitlist.variantSize,
			notified: waitlist.notified,
			notifiedAt: waitlist.notifiedAt,
			createdAt: waitlist.createdAt,
			productName: product.name,
			userName: user.name,
		})
		.from(waitlist)
		.leftJoin(product, eq(waitlist.productId, product.id))
		.leftJoin(user, eq(waitlist.userId, user.id))
		.where(whereClause)
		.orderBy(desc(waitlist.createdAt))
		.limit(pageSize)
		.offset((page - 1) * pageSize);

	const enriched: WaitlistItem[] = items.map((w) => ({
		id: w.id,
		email: w.email,
		userName: w.userName ?? null,
		productName: w.productName ?? "Unknown",
		productId: w.productId,
		variantSize: w.variantSize,
		notified: w.notified,
		notifiedAt: w.notifiedAt,
		createdAt: w.createdAt,
	}));

	return {
		items: enriched,
		total,
		page,
		pageSize,
		totalPages: Math.ceil(total / pageSize),
	};
}

export async function getWaitlistStats() {
	const [stats] = await db
		.select({
			total: count(),
			pending: db.$count(waitlist, eq(waitlist.notified, false)),
			notified: db.$count(waitlist, eq(waitlist.notified, true)),
		})
		.from(waitlist);

	return {
		total: stats.total,
		pending: Number(stats.pending),
		notified: Number(stats.notified),
	};
}
