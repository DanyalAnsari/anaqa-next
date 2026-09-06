import { createSelectSchema } from "drizzle-zod";
import {
  address,
  category,
  collection,
  coupon,
  newsletter,
  product,
  productVariant,
  review,
  shopOrder,
  user,
  waitlist,
  wishlist,
} from "@/database/schemas";

export const addressSelectSchema = createSelectSchema(address);
export const categorySelectSchema = createSelectSchema(category);
export const collectionSelectSchema = createSelectSchema(collection);
export const couponSelectSchema = createSelectSchema(coupon);
export const newsletterSelectSchema = createSelectSchema(newsletter);
export const productSelectSchema = createSelectSchema(product);
export const productVariantSelectSchema = createSelectSchema(productVariant);
export const reviewSelectSchema = createSelectSchema(review);
export const shopOrderSelectSchema = createSelectSchema(shopOrder);
export const userSelectSchema = createSelectSchema(user);
export const waitlistSelectSchema = createSelectSchema(waitlist);
export const wishlistSelectSchema = createSelectSchema(wishlist);
