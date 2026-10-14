import { describe, it, expect } from "vitest";
import {
  storeProductDtoSchema,
  storeCollectionDtoSchema,
  storeCategoryDtoSchema,
  serializeStoreProduct,
  serializeStoreProducts,
  serializeStoreCollection,
  serializeStoreCollections,
  serializeStoreCategory,
  serializeStoreCategories,
} from "@/app/(store)/_lib/dto";

describe("Store Root DTO & Serialization", () => {
  const rawProduct = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    name: "Luxury Silk Abaya",
    slug: "luxury-silk-abaya",
    price: "499.00",
    comparePrice: "599.00",
    averageRating: "4.85",
    reviewCount: 42,
    totalStock: 15,
    image: {
      filePath: "/products/silk-abaya-1.jpg",
      altText: "Luxury Silk Abaya",
    },
  };

  const rawCollection = {
    id: "b1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    name: "Eid Couture",
    slug: "eid-collection",
    description: "Opulent emerald and gold embroidered collection",
    imageFileId: "seed_coll_eid",
    imageFilePath: "/collections/eid-collection.jpg",
    isActive: true,
  };

  const rawCategory = {
    id: "c1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    name: "Abayas",
    slug: "abayas",
    description: "Traditional and modern abayas",
    isActive: true,
    sortOrder: 1,
    productCount: "12",
  };

  it("coerces decimal strings to numbers in storeProductDtoSchema", () => {
    const parsed = storeProductDtoSchema.parse(rawProduct);
    expect(parsed.price).toBe(499);
    expect(parsed.comparePrice).toBe(599);
    expect(parsed.averageRating).toBe(4.85);
    expect(parsed.reviewCount).toBe(42);
    expect(parsed.totalStock).toBe(15);
    expect(parsed.image.filePath).toBe("/products/silk-abaya-1.jpg");
  });

  it("handles null comparePrice gracefully", () => {
    const parsed = storeProductDtoSchema.parse({
      ...rawProduct,
      comparePrice: null,
    });
    expect(parsed.comparePrice).toBeNull();
  });

  it("serializes single and array products", () => {
    const single = serializeStoreProduct(rawProduct);
    expect(single.name).toBe("Luxury Silk Abaya");

    const list = serializeStoreProducts([rawProduct]);
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(rawProduct.id);
  });

  it("serializes collection DTO", () => {
    const parsed = storeCollectionDtoSchema.parse(rawCollection);
    expect(parsed.name).toBe("Eid Couture");
    expect(parsed.slug).toBe("eid-collection");

    const single = serializeStoreCollection(rawCollection);
    expect(single.name).toBe("Eid Couture");
    expect(single.slug).toBe("eid-collection");

    const list = serializeStoreCollections([rawCollection]);
    expect(list).toHaveLength(1);
    expect(list[0].slug).toBe("eid-collection");
  });

  it("serializes category DTO and coerces productCount", () => {
    const parsed = storeCategoryDtoSchema.parse(rawCategory);
    expect(parsed.name).toBe("Abayas");
    expect(parsed.productCount).toBe(12);

    const single = serializeStoreCategory(rawCategory);
    expect(single.productCount).toBe(12);

    const list = serializeStoreCategories([rawCategory]);
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe("Abayas");
  });
});
