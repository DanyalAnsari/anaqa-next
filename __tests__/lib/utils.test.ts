import { describe, it, expect } from "vitest";
import {
  cn,
  formatPrice,
  getInitials,
  formatDate,
  calculateDiscountPercent,
  slugify,
  formatCompactNumber,
  truncate,
} from "@/lib/utils";

describe("lib/utils", () => {
  describe("cn (tailwind merge)", () => {
    it("merges class names correctly", () => {
      expect(cn("px-2 py-1", "bg-red-500")).toBe("px-2 py-1 bg-red-500");
      expect(cn("px-2", { "text-white": true, "opacity-50": false })).toBe(
        "px-2 text-white",
      );
      expect(cn("p-4", "p-2")).toBe("p-2");
    });
  });

  describe("formatPrice", () => {
    it("formats amount in SAR currency", () => {
      const formatted = formatPrice(150);
      expect(formatted).toContain("150");
      expect(formatted).toMatch(/SAR|\u0631\.\u0633/);
    });
  });

  describe("getInitials", () => {
    it("returns uppercase initials for single and multi-word names", () => {
      expect(getInitials("Danyal Ansari")).toBe("DA");
      expect(getInitials("Sara")).toBe("S");
      expect(getInitials("John Middle Doe")).toBe("JD");
      expect(getInitials("John   Doe")).toBe("JD");
      expect(getInitials("")).toBe("?");
      expect(getInitials("   ")).toBe("?");
      expect(getInitials(null)).toBe("?");
      expect(getInitials(undefined)).toBe("?");
    });
  });

  describe("formatDate", () => {
    it("formats date into human-readable string", () => {
      const date = new Date("2026-05-15T00:00:00Z");
      const formatted = formatDate(date);
      expect(formatted).toContain("May");
      expect(formatted).toContain("2026");
    });
  });

  describe("calculateDiscountPercent", () => {
    it("calculates percentage discount accurately", () => {
      expect(calculateDiscountPercent(80, 100)).toBe(20);
      expect(calculateDiscountPercent(50, 100)).toBe(50);
      expect(calculateDiscountPercent(100, 100)).toBe(0);
      expect(calculateDiscountPercent(120, 100)).toBe(0);
      expect(calculateDiscountPercent(100, null)).toBe(0);
    });
  });

  describe("slugify", () => {
    it("converts text into URL-friendly kebab-case slugs", () => {
      expect(slugify("Summer Luxury Silk")).toBe("summer-luxury-silk");
      expect(slugify("  Women's Abaya & Kaftan!  ")).toBe("womens-abaya-kaftan");
      expect(slugify("Multiple   Spaces and---Dashes")).toBe("multiple-spaces-and-dashes");
    });
  });

  describe("formatCompactNumber", () => {
    it("formats thousands and millions concisely", () => {
      expect(formatCompactNumber(1200)).toBe("1.2K");
      expect(formatCompactNumber(450)).toBe("450");
    });
  });

  describe("truncate", () => {
    it("truncates strings exceeding specified length", () => {
      expect(truncate("Hello world", 5)).toBe("Hello...");
      expect(truncate("Hello", 10)).toBe("Hello");
    });
  });
});
