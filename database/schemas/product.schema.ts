import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { genderEnum, sizeEnum } from "./enums";
import { primaryId, timestamps } from "./_helpers";

export const category = pgTable(
  "category",
  {
    ...primaryId,
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    imageFilePath: text("image_file_path"),
    parentCategoryId: uuid("parent_category_id").references(
      (): AnyPgColumn => category.id, // ← proper self-ref type
      { onDelete: "set null" },
    ),
    level: integer("level").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("category_parent_idx").on(t.parentCategoryId)],
);

export type Category = typeof category.$inferSelect;
export type NewCategory = typeof category.$inferInsert;

export const collection = pgTable("collection", {
  ...primaryId,
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  imageFileId: text("image_file_id").notNull(),
  imageFilePath: text("image_file_path").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  ...timestamps,
});

export type Collection = typeof collection.$inferSelect;
export type NewCollection = typeof collection.$inferInsert;

// ─────────────────────────────────────────────────────────────────────────────
// Product
// ─────────────────────────────────────────────────────────────────────────────

export const product = pgTable(
  "product",
  {
    ...primaryId,
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    shortDescription: text("short_description"),
    price: numeric("price", { precision: 12, scale: 2 }).notNull(),
    comparePrice: numeric("compare_price", { precision: 12, scale: 2 }),
    thumbnail: text("thumbnail").notNull().default(""),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => category.id),
    collectionId: uuid("collection_id").references(() => collection.id, {
      onDelete: "set null",
    }),
    tags: text("tags").array().notNull().default([]),
    gender: genderEnum("gender").notNull(),
    totalStock: integer("total_stock").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    isFeatured: boolean("is_featured").notNull().default(false),
    averageRating: numeric("average_rating", { precision: 3, scale: 2 })
      .notNull()
      .default("0"),
    reviewCount: integer("review_count").notNull().default(0),
    soldCount: integer("sold_count").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("product_category_idx").on(t.categoryId),
    index("product_collection_idx").on(t.collectionId),
    index("product_active_category_price_idx").on(
      t.isActive,
      t.categoryId,
      t.price,
    ),
    index("product_active_gender_price_idx").on(t.isActive, t.gender, t.price),
    index("product_active_featured_idx").on(t.isActive, t.isFeatured),
    index("product_active_sold_idx").on(t.isActive, t.soldCount),
    index("product_active_rating_idx").on(t.isActive, t.averageRating),
    index("product_active_created_idx").on(t.isActive, t.createdAt),
    index("product_active_stock_idx").on(t.isActive, t.totalStock),
  ],
);

export type Product = typeof product.$inferSelect;
export type NewProduct = typeof product.$inferInsert;

// ─────────────────────────────────────────────────────────────────────────────
// Product Images (Normalized Table)
// ─────────────────────────────────────────────────────────────────────────────

export const productImage = pgTable(
  "product_image",
  {
    ...primaryId,
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    filePath: text("file_path").notNull(),
    altText: text("alt_text"),
    position: integer("position").notNull().default(0),
    isPrimary: boolean("is_primary").notNull().default(false),
    ...timestamps,
  },
  (t) => [
    index("product_image_product_idx").on(t.productId),
    index("product_image_product_position_idx").on(t.productId, t.position),
  ],
);

export type ProductImage = typeof productImage.$inferSelect;
export type NewProductImage = typeof productImage.$inferInsert;

// ─────────────────────────────────────────────────────────────────────────────
// Product Variants  (one row per size per product)
// ─────────────────────────────────────────────────────────────────────────────

export interface VariantImage {
  image_path: string;
  primary: boolean;
}

export const productVariant = pgTable(
  "product_variant",
  {
    ...primaryId,
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    size: sizeEnum("size").notNull(),
    stock: integer("stock").notNull().default(0),
    sku: text("sku").notNull().unique(),
    isPrimary: boolean("is_primary").notNull().default(false),
    variantImages: jsonb("variant_images")
      .$type<VariantImage[]>()
      .notNull()
      .default([]),
  },
  (t) => [
    index("product_variant_product_idx").on(t.productId),
    uniqueIndex("product_variant_product_size_uq").on(t.productId, t.size),
  ],
);

export type ProductVariant = typeof productVariant.$inferSelect;
export type NewProductVariant = typeof productVariant.$inferInsert;
