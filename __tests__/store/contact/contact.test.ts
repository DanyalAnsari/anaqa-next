import { describe, it, expect, vi } from "vitest";
import { contactFormSchema } from "@/app/(store)/contact/_lib/validations";
import { submitContactForm } from "@/app/(store)/contact/_lib/actions";

vi.mock("@/database", () => ({
  db: {
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockResolvedValue(undefined),
    }),
  },
}));

describe("Contact Feature Tests", () => {
  describe("contactFormSchema", () => {
    it("validates valid contact form submission", () => {
      const result = contactFormSchema.safeParse({
        name: "Amira",
        email: "amira@example.com",
        subject: "Order Inquiry",
        message: "Hello, I would like to inquire about international shipping timelines.",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid email", () => {
      const result = contactFormSchema.safeParse({
        name: "Amira",
        email: "not-an-email",
        subject: "Order Inquiry",
        message: "Hello, I would like to inquire about international shipping timelines.",
      });
      expect(result.success).toBe(false);
    });

    it("rejects short message", () => {
      const result = contactFormSchema.safeParse({
        name: "Amira",
        email: "amira@example.com",
        subject: "Order Inquiry",
        message: "Short",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("submitContactForm action", () => {
    it("succeeds with valid data", async () => {
      const result = await submitContactForm({
        name: "Fatima",
        email: "fatima@example.com",
        subject: "Size Consultation",
        message: "Could you please help me pick the right abaya size between S and M?",
      });
      expect(result.success).toBe(true);
    });

    it("returns error for invalid input without crashing", async () => {
      const result = await submitContactForm({
        name: "",
        email: "invalid",
        subject: "",
        message: "",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeTruthy();
      }
    });
  });
});
