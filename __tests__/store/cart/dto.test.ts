import { describe, it, expect } from "vitest";
import {
  cartItemDtoSchema,
  cartDtoSchema,
  serializeCartItem,
  serializeCart,
} from "@/app/(store)/cart/_lib/dto";

describe("Cart DTO & Serialization", () => {
  const rawCartItem = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    variantId: "d1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    productId: "b1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    sku: "ANQ-CRP-M",
    size: "M" as const,
    quantity: 2,
    price: "299.00",
    productName: "Crepe Abaya",
    productSlug: "crepe-abaya",
    productIsActive: true,
    currentStock: 10,
    imageFilePath: "/products/crepe-abaya-1.jpg",
    imageAlt: "Crepe Abaya",
  };

  it("coerces decimal price and parses cart item", () => {
    const parsed = cartItemDtoSchema.parse(rawCartItem);
    expect(parsed.price).toBe(299);
    expect(parsed.quantity).toBe(2);
    expect(parsed.size).toBe("M");
    expect(parsed.productName).toBe("Crepe Abaya");
  });

  it("serializes single cart item via serializeCartItem", () => {
    const serialized = serializeCartItem(rawCartItem);
    expect(serialized.id).toBe(rawCartItem.id);
    expect(serialized.currentStock).toBe(10);
  });

  it("serializes cart and calculates subtotals via cartDtoSchema", () => {
    const rawCart = {
      id: "c1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      items: [rawCartItem],
      couponCode: "SAVE10",
      itemCount: 2,
      subtotal: "598.00",
    };

    const parsed = cartDtoSchema.parse(rawCart);
    expect(parsed.subtotal).toBe(598);
    expect(parsed.itemCount).toBe(2);
    expect(parsed.couponCode).toBe("SAVE10");
    expect(parsed.items).toHaveLength(1);

    const serialized = serializeCart(rawCart);
    expect(serialized.items[0].productSlug).toBe("crepe-abaya");
  });
});
