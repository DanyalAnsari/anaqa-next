import "server-only";

import { db } from "@/database";
import { review, user, product } from "@/database/schemas";
import { eq, desc, count, and } from "drizzle-orm";
import {
  parsePage,
  parsePageSize,
  parseEnumFilter,
} from "@/lib/validations/common";
import {
  serializeReviewItems,
  serializeReviewStats,
  type ReviewItemDTO,
  type ReviewStatsDTO,
} from "./dto";

export interface ReviewsFilters {
  status?: "all" | "pending" | "approved";
  page?: number;
  pageSize?: number;
}

export async function getReviews(filters: ReviewsFilters = {}): Promise<{
  reviews: ReviewItemDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const status = parseEnumFilter(
    filters.status,
    ["all", "pending", "approved"] as const,
    "all",
  );
  const page = parsePage(filters.page, 1);
  const pageSize = parsePageSize(filters.pageSize, 10);
  const conditions = [];
  if (status === "pending") conditions.push(eq(review.isApproved, false));
  if (status === "approved") conditions.push(eq(review.isApproved, true));
  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [{ total }] = await db
    .select({ total: count() })
    .from(review)
    .where(whereClause);

  const rawReviews = await db
    .select({
      id: review.id,
      userName: user.name,
      userEmail: user.email,
      productName: product.name,
      productId: review.productId,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      isVerifiedPurchase: review.isVerifiedPurchase,
      isApproved: review.isApproved,
      createdAt: review.createdAt,
    })
    .from(review)
    .leftJoin(user, eq(user.id, review.userId))
    .leftJoin(product, eq(product.id, review.productId))
    .where(whereClause)
    .orderBy(desc(review.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const formattedReviews = rawReviews.map((item) => ({
    ...item,
    userName: item.userName ?? "Unknown",
    userEmail: item.userEmail ?? "",
    productName: item.productName ?? "Unknown Product",
  }));

  return {
    reviews: serializeReviewItems(formattedReviews),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getReviewStats(): Promise<ReviewStatsDTO> {
  const [stats] = await db
    .select({
      total: count(),
      pending: db.$count(review, eq(review.isApproved, false)),
      approved: db.$count(review, eq(review.isApproved, true)),
    })
    .from(review);

  return serializeReviewStats({
    total: stats?.total ?? 0,
    pending: Number(stats?.pending ?? 0),
    approved: Number(stats?.approved ?? 0),
  });
}
