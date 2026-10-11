import { describe, it, expect } from "vitest";
import {
  productInputSchema,
  productVariantInputSchema,
  SIZES,
  GENDERS,
} from "@/app/admin/products/_lib/validations";

describe("Admin Product Validations", () => {
  const validVariant = {
    size: "M" as const,
    stock: 25,
    sku: "ANQ-SILK-M",
    isPrimary: true,
    variantImages: [
      { image_path: "/products/silk-1.webp", primary: true },
      { image_path: "/products/silk-2.webp", primary: false },
    ],
  };

  const validProduct = {
    name: "Pure Silk Embroidered Abaya",
    description: "Handcrafted luxurious silk garment.",
    shortDescription: "Elegant modest piece.",
    price: 499.99,
    comparePrice: 599.99,
    categoryId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
    collectionId: "b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22",
    tags: ["abaya", "silk", "eid-collection"],
    gender: "women" as const,
    isActive: true,
    isFeatured: true,
    variants: [validVariant],
  };

  describe("Product Variant Schema", () => {
    it("validates a well-formed variant", () => {
      const res = productVariantInputSchema.safeParse(validVariant);
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.size).toBe("M");
        expect(res.data.stock).toBe(25);
        expect(res.data.isPrimary).toBe(true);
        expect(res.data.variantImages).toHaveLength(2);
      }
    });

    it("rejects invalid size", () => {
      const res = productVariantInputSchema.safeParse({
        ...validVariant,
        size: "UNKNOWN_SIZE",
      });
      expect(res.success).toBe(false);
    });

    it("rejects negative stock units", () => {
      const res = productVariantInputSchema.safeParse({
        ...validVariant,
        stock: -5,
      });
      expect(res.success).toBe(false);
    });

    it("rejects empty SKU string", () => {
      const res = productVariantInputSchema.safeParse({
        ...validVariant,
        sku: "   ",
      });
      expect(res.success).toBe(false);
    });

    it("coerces numeric string stock to integer", () => {
      const res = productVariantInputSchema.safeParse({
        ...validVariant,
        stock: "42",
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.stock).toBe(42);
      }
    });
  });

  describe("Product Mutation Schema", () => {
    it("validates full valid product input", () => {
      const res = productInputSchema.safeParse(validProduct);
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.name).toBe("Pure Silk Embroidered Abaya");
        expect(res.data.price).toBe(499.99);
        expect(res.data.gender).toBe("women");
        expect(res.data.variants).toHaveLength(1);
      }
    });

    it("rejects name shorter than 2 characters", () => {
      const res = productInputSchema.safeParse({
        ...validProduct,
        name: "A",
      });
      expect(res.success).toBe(false);
    });

    it("rejects invalid category UUID", () => {
      const res = productInputSchema.safeParse({
        ...validProduct,
        categoryId: "invalid-uuid-string",
      });
      expect(res.success).toBe(false);
    });

    it("rejects negative product price", () => {
      const res = productInputSchema.safeParse({
        ...validProduct,
        price: -10,
      });
      expect(res.success).toBe(false);
    });

    it("requires at least one variant", () => {
      const res = productInputSchema.safeParse({
        ...validProduct,
        variants: [],
      });
      expect(res.success).toBe(false);
    });

    it("supports all defined sizes and genders", () => {
      expect(SIZES).toEqual(["XS", "S", "M", "L", "XL", "XXL"]);
      expect(GENDERS).toEqual(["men", "women", "unisex"]);
    });
  });
});
