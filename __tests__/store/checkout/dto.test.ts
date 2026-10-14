import { describe, it, expect } from "vitest";
import {
  checkoutConfirmationDtoSchema,
  serializeCheckoutConfirmation,
} from "@/app/(store)/checkout/_lib/dto";

describe("Checkout DTO & Serialization", () => {
  const rawConfirmation = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    orderNumber: "ORD-99887766",
    status: "pending" as const,
    subtotal: "450.00",
    shipping: "0.00",
    discount: "0.00",
    tax: "67.50",
    total: "517.50",
    shippingFullName: "Fatima Ahmed",
    shippingPhone: "+966500000002",
    shippingStreet: "Olaya Street",
    shippingCity: "Riyadh",
    shippingState: "Riyadh Province",
    shippingPostalCode: "11564",
    shippingCountry: "Saudi Arabia",
    paymentMethod: "cod" as const,
    customerNote: "Ring the bell",
    createdAt: new Date("2026-03-01T10:00:00Z"),
    items: [
      {
        id: "b1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        title: "Silk Abaya",
        sizeLabel: "M",
        imageUrl: "/products/silk-abaya-1.jpg",
        quantity: 1,
        unitPrice: "450.00",
        totalPrice: "450.00",
      },
    ],
  };

  it("coerces decimal fields and parses confirmation DTO", () => {
    const parsed = checkoutConfirmationDtoSchema.parse(rawConfirmation);
    expect(parsed.total).toBe(517.5);
    expect(parsed.subtotal).toBe(450);
    expect(parsed.tax).toBe(67.5);
    expect(parsed.items[0].unitPrice).toBe(450);
    expect(parsed.items[0].totalPrice).toBe(450);
    expect(parsed.orderNumber).toBe("ORD-99887766");
  });

  it("serializes checkout confirmation via serializeCheckoutConfirmation", () => {
    const serialized = serializeCheckoutConfirmation(rawConfirmation);
    expect(serialized.id).toBe(rawConfirmation.id);
    expect(serialized.shippingFullName).toBe("Fatima Ahmed");
    expect(serialized.items).toHaveLength(1);
  });
});
