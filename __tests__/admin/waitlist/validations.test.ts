import { describe, it, expect } from "vitest";
import { waitlistActionSchema } from "@/app/admin/waitlist/_lib/validations";
import {
  serializeWaitlistItems,
  serializeWaitlistStats,
} from "@/app/admin/waitlist/_lib/dto";

describe("Waitlist Validations & DTO", () => {
  const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  describe("waitlistActionSchema", () => {
    it("validates valid waitlist UUID", () => {
      expect(waitlistActionSchema.safeParse({ id: validUuid }).success).toBe(true);
    });

    it("rejects non-UUID", () => {
      expect(waitlistActionSchema.safeParse({ id: "invalid-id" }).success).toBe(false);
    });
  });

  describe("DTO serializers", () => {
    it("serializes waitlist items", () => {
      const items = [
        {
          id: validUuid,
          email: "customer@example.com",
          userName: "Laila",
          productName: "Silk Caftan",
          productId: validUuid,
          variantSize: "L",
          notified: false,
          notifiedAt: null,
          createdAt: new Date(),
        },
      ];

      const serialized = serializeWaitlistItems(items);
      expect(serialized).toHaveLength(1);
      expect(serialized[0].productName).toBe("Silk Caftan");
      expect(serialized[0].notified).toBe(false);
    });

    it("serializes waitlist stats", () => {
      const stats = {
        total: 80,
        pending: 65,
        notified: 15,
      };

      const serialized = serializeWaitlistStats(stats);
      expect(serialized.total).toBe(80);
      expect(serialized.pending).toBe(65);
    });
  });
});
