import { describe, it, expect } from "vitest";
import {
  serializeWaitlistItem,
  serializeWaitlistItems,
} from "@/app/account/waitlist/_lib/dto";

describe("Waitlist DTO Serializer", () => {
  const validItem = {
    id: "a1b2c3d4-e5f6-4a8b-9c0d-1e2f3a4b5c6d",
    email: "user@example.com",
    productId: "b2c3d4e5-f6a7-4b9c-8d1e-2f3a4b5c6d7e",
    variantSize: "M",
    notified: false,
    notifiedAt: null,
    createdAt: new Date("2026-01-01T12:00:00Z"),
    productName: "Silk Abaya",
    productSlug: "silk-abaya",
    productPrice: "199.99",
    productIsActive: true,
    imageUrl: "/images/abaya-1.jpg",
    imageAlt: "Silk Abaya",
    currentStock: 0,
    isBackInStock: false,
  };

  it("coerces string numbers to numbers and parses valid item", () => {
    const result = serializeWaitlistItem(validItem);

    expect(result.id).toBe(validItem.id);
    expect(result.productPrice).toBe(199.99);
    expect(result.currentStock).toBe(0);
    expect(result.isBackInStock).toBe(false);
    expect(result.imageUrl).toBe("/images/abaya-1.jpg");
  });

  it("handles notified items and null imageUrl", () => {
    const notifiedItem = {
      ...validItem,
      notified: true,
      notifiedAt: new Date("2026-01-02T12:00:00Z"),
      imageUrl: null,
      currentStock: 5,
      isBackInStock: true,
    };

    const result = serializeWaitlistItem(notifiedItem);
    expect(result.notified).toBe(true);
    expect(result.notifiedAt).toEqual(new Date("2026-01-02T12:00:00Z"));
    expect(result.imageUrl).toBeNull();
    expect(result.currentStock).toBe(5);
    expect(result.isBackInStock).toBe(true);
  });

  it("serializes an array of waitlist items", () => {
    const results = serializeWaitlistItems([validItem]);
    expect(results).toHaveLength(1);
    expect(results[0].productName).toBe("Silk Abaya");
  });
});
