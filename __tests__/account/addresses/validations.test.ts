import { describe, it, expect } from "vitest";
import { addressMutationSchema } from "@/app/account/addresses/_lib/validations";

describe("Address Validations", () => {
  const validAddress = {
    label: "home",
    fullName: "Jane Doe",
    phone: "+966501234567",
    street: "123 King Fahd Rd",
    city: "Riyadh",
    state: "Riyadh Province",
    postalCode: "12345",
    country: "SA",
    isDefault: false,
  };

  it("validates a complete and correct address", () => {
    const result = addressMutationSchema.safeParse(validAddress);
    expect(result.success).toBe(true);
  });

  it("trims whitespace on all text fields", () => {
    const result = addressMutationSchema.safeParse({
      ...validAddress,
      label: "  office  ",
      fullName: "  Jane Doe  ",
      street: "  123 Main St  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.label).toBe("office");
      expect(result.data.fullName).toBe("Jane Doe");
      expect(result.data.street).toBe("123 Main St");
    }
  });

  it("rejects when fullName is shorter than 2 characters", () => {
    const result = addressMutationSchema.safeParse({
      ...validAddress,
      fullName: "J",
    });
    expect(result.success).toBe(false);
  });

  it("rejects when street is missing or empty", () => {
    const result = addressMutationSchema.safeParse({
      ...validAddress,
      street: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects when city is missing or empty", () => {
    const result = addressMutationSchema.safeParse({
      ...validAddress,
      city: "",
    });
    expect(result.success).toBe(false);
  });
});
