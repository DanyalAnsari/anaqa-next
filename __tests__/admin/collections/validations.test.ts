import { describe, it, expect } from "vitest";
import { collectionMutationSchema } from "@/app/admin/collections/_lib/validations";
import { serializeCollectionItems } from "@/app/admin/collections/_lib/dto";

describe("Collection Validations & DTO", () => {
  const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  describe("collectionMutationSchema", () => {
    it("validates valid collection input", () => {
      const valid = {
        name: "Summer Drop",
        slug: "summer-drop",
        description: "Hot summer styles",
        isActive: true,
        isFeatured: true,
      };

      const result = collectionMutationSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Summer Drop");
      }
    });

    it("rejects names shorter than 2 characters", () => {
      const invalid = {
        name: "S",
      };

      const result = collectionMutationSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("applies default active and featured flags", () => {
      const minimal = {
        name: "Winter Capsule",
      };

      const result = collectionMutationSchema.safeParse(minimal);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isActive).toBe(true);
        expect(result.data.isFeatured).toBe(false);
      }
    });
  });

  describe("collectionItemDtoSchema & serializer", () => {
    it("serializes valid collection item rows", () => {
      const row = {
        id: validUuid,
        name: "Silk Edition",
        slug: "silk-edition",
        description: null,
        imageFilePath: "/collections/silk.webp",
        isActive: true,
        isFeatured: false,
        productCount: 12,
        createdAt: new Date(),
      };

      const serialized = serializeCollectionItems([row]);
      expect(serialized).toHaveLength(1);
      expect(serialized[0].name).toBe("Silk Edition");
      expect(serialized[0].productCount).toBe(12);
    });

    it("throws on invalid UUID for collection item DTO", () => {
      const invalidRow = {
        id: "not-a-uuid",
        name: "Invalid",
        slug: "invalid",
        description: null,
        imageFilePath: "/collections/invalid.webp",
        isActive: true,
        isFeatured: false,
        productCount: 0,
        createdAt: new Date(),
      };

      expect(() => serializeCollectionItems([invalidRow])).toThrow();
    });
  });
});
