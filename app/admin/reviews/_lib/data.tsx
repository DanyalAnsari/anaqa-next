import "server-only";

import { db } from "@/database";
import { review, user, product } from "@/database/schemas";
import { eq, desc, count, and } from "drizzle-orm";

export interface ReviewItem {
  id: string;
  userName: string;
  userEmail: string;
  productName: string;
  productId: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: Date;
}

export interface ReviewsFilters {
  status?: "all" | "pending" | "approved";
  page?: number;
  pageSize?: number;
}

export async function getReviews(filters: ReviewsFilters = {}) {
  const { status = "all", page = 1, pageSize = 10 } = filters;
  const conditions = [];
  if (status === "pending") conditions.push(eq(review.isApproved, false));
  if (status === "approved") conditions.push(eq(review.isApproved, true));
  const whereClause = conditions.length ? and(...conditions) : undefined;
  const [{ total }] = await db
    .select({ total: count() })
    .from(review)
    .where(whereClause);
  const reviews = await db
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
  return {
    reviews: reviews.map((item) => ({
      ...item,
      userName: item.userName ?? "Unknown",
      userEmail: item.userEmail ?? "",
      productName: item.productName ?? "Unknown Product",
    })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}
export async function getReviewStats() {
  const [stats] = await db
    .select({
      total: count(),
      pending: db.$count(review, eq(review.isApproved, false)),
      approved: db.$count(review, eq(review.isApproved, true)),
    })
    .from(review);

  return {
    total: stats.total,
    pending: Number(stats.pending),
    approved: Number(stats.approved),
  };
}
