import { describe, it, expect } from "vitest";
import {
  collectionDetailDtoSchema,
  serializeCollectionDetail,
} from "@/app/(store)/collections/[slug]/_lib/dto";

describe("Collection Detail DTO", () => {
  const rawCollectionDetail = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    name: "Summer Essentials",
    slug: "summer-essentials",
    description: "Breathable linens and airy silks for summer days.",
    imageFilePath: "/collections/summer-essentials.jpg",
    isActive: true,
    products: [
      {
        id: "b1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        name: "Linen Maxi Dress",
        slug: "linen-maxi-dress",
        price: 380,
        comparePrice: null,
        averageRating: 4.7,
        reviewCount: 9,
        totalStock: 12,
        image: {
          filePath: "/products/maxi-dress-1.jpg",
          altText: "Linen Maxi Dress",
        },
      },
    ],
  };

  it("parses and validates collection detail with products", () => {
    const parsed = collectionDetailDtoSchema.parse(rawCollectionDetail);
    expect(parsed.name).toBe("Summer Essentials");
    expect(parsed.products).toHaveLength(1);
    expect(parsed.products[0].price).toBe(380);
  });

  it("serializes collection detail via serializeCollectionDetail", () => {
    const serialized = serializeCollectionDetail(rawCollectionDetail);
    expect(serialized.slug).toBe("summer-essentials");
    expect(serialized.products[0].slug).toBe("linen-maxi-dress");
  });
});
