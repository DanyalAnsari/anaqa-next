import { describe, it, expect } from "vitest";
import {
  checkoutFormSchema,
  orderInsertSchema,
} from "@/app/(store)/checkout/_lib/validations";

describe("Checkout Validations", () => {
  const validUuid = "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d";

  describe("checkoutFormSchema", () => {
    it("validates valid checkout form input", () => {
      const result = checkoutFormSchema.safeParse({
        addressId: validUuid,
        paymentMethod: "cod",
        note: "Deliver after 5 PM",
        terms: "on",
        expectedTotal: "287.50",
      });
      expect(result.success).toBe(true);
    });

    it("validates card payment method input", () => {
      const result = checkoutFormSchema.safeParse({
        addressId: validUuid,
        paymentMethod: "card",
        note: "Handle with care",
        terms: "on",
        expectedTotal: "287.50",
      });
      expect(result.success).toBe(true);
    });

    it("rejects when terms agreement is missing", () => {
      const result = checkoutFormSchema.safeParse({
        addressId: validUuid,
        paymentMethod: "cod",
        note: "",
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid address ID", () => {
      const result = checkoutFormSchema.safeParse({
        addressId: "invalid-id",
        paymentMethod: "cod",
        terms: "on",
        expectedTotal: "287.50",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("orderInsertSchema", () => {
    it("validates full order insert object", () => {
      const result = orderInsertSchema.safeParse({
        orderNumber: "ORD-12345678",
        userId: validUuid,
        subtotal: "100.00",
        shipping: "0.00",
        discount: "0.00",
        tax: "15.00",
        total: "115.00",
        shippingFullName: "Amina Khan",
        shippingPhone: "+966500000001",
        shippingStreet: "King Abdulaziz Rd",
        shippingCity: "Jeddah",
        shippingState: "Makkah",
        shippingPostalCode: "21589",
        shippingCountry: "SA",
        shippingMethod: "standard",
        paymentMethod: "cod",
        customerNote: "Please handle with care",
      });
      expect(result.success).toBe(true);
    });
  });
});
