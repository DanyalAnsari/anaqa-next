import { describe, it, expect } from "vitest";
import {
  sendNewsletterSchema,
  subscriberActionSchema,
} from "@/app/admin/settings/_lib/validations";
import {
  serializeSubscriberItems,
  serializeSubscriberStats,
} from "@/app/admin/settings/_lib/dto";

describe("Settings Validations & DTO", () => {
  const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  describe("sendNewsletterSchema", () => {
    it("validates valid newsletter broadcast input", () => {
      const valid = {
        subject: "Exclusive Eid Collection Launch",
        content: "We are thrilled to announce our new Eid collection...",
      };

      const result = sendNewsletterSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it("rejects empty subject or content", () => {
      expect(
        sendNewsletterSchema.safeParse({ subject: "", content: "Valid" }).success,
      ).toBe(false);
      expect(
        sendNewsletterSchema.safeParse({ subject: "Valid", content: "" }).success,
      ).toBe(false);
    });
  });

  describe("subscriberActionSchema", () => {
    it("validates valid UUID", () => {
      expect(subscriberActionSchema.safeParse({ id: validUuid }).success).toBe(true);
    });

    it("rejects invalid UUID", () => {
      expect(subscriberActionSchema.safeParse({ id: "invalid-id" }).success).toBe(false);
    });
  });

  describe("DTO serializers", () => {
    it("serializes subscriber items", () => {
      const raw = [
        {
          id: validUuid,
          email: "customer@example.com",
          isActive: true,
          subscribedAt: new Date(),
          unsubscribedAt: null,
        },
      ];

      const serialized = serializeSubscriberItems(raw);
      expect(serialized).toHaveLength(1);
      expect(serialized[0].email).toBe("customer@example.com");
      expect(serialized[0].isActive).toBe(true);
    });

    it("serializes subscriber stats", () => {
      const stats = {
        total: 500,
        active: 450,
        unsubscribed: 50,
      };

      const serialized = serializeSubscriberStats(stats);
      expect(serialized.total).toBe(500);
      expect(serialized.active).toBe(450);
    });
  });
});
