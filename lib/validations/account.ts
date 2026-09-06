import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { address, review, waitlist, wishlist } from "@/database/schemas";
import { uuidSchema } from "./common";

export const addressMutationSchema = createInsertSchema(address, {
  label: z.string().trim().min(1).max(50),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(1).max(30),
  street: z.string().trim().min(1).max(200),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(20),
  country: z.string().trim().min(1).max(100),
  isDefault: z.boolean().optional(),
}).pick({
  label: true,
  fullName: true,
  phone: true,
  street: true,
  city: true,
  state: true,
  postalCode: true,
  country: true,
  isDefault: true,
});

export const reviewMutationSchema = createInsertSchema(review, {
  productId: uuidSchema,
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(100),
  comment: z.string().trim().min(10).max(1_000),
}).pick({ productId: true, rating: true, title: true, comment: true });

export const waitlistMutationSchema = createInsertSchema(waitlist, {
  productId: uuidSchema,
}).pick({ productId: true, variantSize: true });
export const wishlistMutationSchema = createInsertSchema(wishlist, {
  productId: uuidSchema,
}).pick({ productId: true });
