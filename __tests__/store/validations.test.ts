import { describe, it, expect } from "vitest";
import {
  newsletterInsertSchema,
  storeSearchQuerySchema,
} from "@/app/(store)/_lib/validations";

describe("Store Validations", () => {
  describe("newsletterInsertSchema", () => {
    it("validates and normalizes valid email address", () => {
      const result = newsletterInsertSchema.safeParse({
        email: "  Customer@Example.COM  ",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe("customer@example.com");
      }
    });

    it("rejects invalid email formats", () => {
      const result = newsletterInsertSchema.safeParse({
        email: "not-an-email",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("storeSearchQuerySchema", () => {
    it("parses valid search query and sets defaults", () => {
      const result = storeSearchQuerySchema.safeParse({
        q: "abaya",
        page: "2",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.q).toBe("abaya");
        expect(result.data.page).toBe(2);
        expect(result.data.limit).toBe(12);
      }
    });

    it("handles empty parameters with defaults", () => {
      const result = storeSearchQuerySchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.q).toBe("");
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(12);
      }
    });
  });
});
