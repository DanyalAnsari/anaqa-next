import { describe, it, expect } from "vitest";
import {
  updateOrderStatusSchema,
  updateAdminNoteSchema,
} from "@/app/admin/orders/_lib/validations";
import {
  serializeOrderListItems,
  serializeOrderDetail,
  serializeOrderStats,
  VALID_TRANSITIONS,
} from "@/app/admin/orders/_lib/dto";

describe("Order Validations & DTO", () => {
  const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  describe("updateOrderStatusSchema", () => {
    it("validates valid status change input", () => {
      const valid = {
        orderId: validUuid,
        status: "shipped",
        note: "Dispatched with SMSA Express",
      };

      const result = updateOrderStatusSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it("rejects invalid status enum value", () => {
      const invalid = {
        orderId: validUuid,
        status: "completed",
      };

      const result = updateOrderStatusSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("rejects invalid UUID", () => {
      const invalid = {
        orderId: "invalid-id",
        status: "processing",
      };

      const result = updateOrderStatusSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("updateAdminNoteSchema", () => {
    it("validates valid note input", () => {
      const valid = {
        orderId: validUuid,
        note: "Customer requested delivery before 5 PM",
      };

      expect(updateAdminNoteSchema.safeParse(valid).success).toBe(true);
    });

    it("rejects note exceeding max length", () => {
      const invalid = {
        orderId: validUuid,
        note: "a".repeat(5001),
      };

      expect(updateAdminNoteSchema.safeParse(invalid).success).toBe(false);
    });
  });

  describe("VALID_TRANSITIONS state machine", () => {
    it("allows pending to go to confirmed or cancelled", () => {
      expect(VALID_TRANSITIONS.pending).toEqual(["confirmed", "cancelled"]);
    });

    it("allows processing, shipped, and delivered to transition to cancelled, and leaves cancelled terminal", () => {
      expect(VALID_TRANSITIONS.processing).toEqual(["shipped", "cancelled"]);
      expect(VALID_TRANSITIONS.shipped).toEqual(["delivered", "cancelled"]);
      expect(VALID_TRANSITIONS.delivered).toEqual(["cancelled"]);
      expect(VALID_TRANSITIONS.cancelled).toEqual([]);
    });
  });

  describe("DTO serializers", () => {
    it("serializes order list items", () => {
      const rawList = [
        {
          id: validUuid,
          orderNumber: "ORD-9999",
          customerName: "Sarah Al-Ghamdi",
          customerEmail: "sarah@example.com",
          status: "pending",
          paymentStatus: "paid",
          paymentMethod: "card",
          total: 850,
          itemsCount: 3,
          createdAt: new Date(),
        },
      ];

      const serialized = serializeOrderListItems(rawList);
      expect(serialized).toHaveLength(1);
      expect(serialized[0].orderNumber).toBe("ORD-9999");
      expect(serialized[0].total).toBe(850);
    });

    it("serializes order stats", () => {
      const stats = {
        total: 50,
        pending: 10,
        processing: 15,
        shipped: 20,
        delivered: 5,
      };

      const serialized = serializeOrderStats(stats);
      expect(serialized.total).toBe(50);
      expect(serialized.shipped).toBe(20);
    });

    it("serializes detailed order view", () => {
      const detail = {
        id: validUuid,
        orderNumber: "ORD-8888",
        status: "shipped",
        paymentStatus: "paid",
        paymentMethod: "apple_pay",
        subtotal: 500,
        shipping: 25,
        discount: 0,
        tax: 75,
        total: 600,
        shippingFullName: "Sarah Al-Ghamdi",
        shippingPhone: "+966501234567",
        shippingStreet: "Olaya St",
        shippingCity: "Riyadh",
        shippingState: "Riyadh",
        shippingPostalCode: "12345",
        shippingCountry: "Saudi Arabia",
        shippingMethod: "express",
        customerNote: null,
        adminNote: "VIP customer",
        couponCode: null,
        createdAt: new Date(),
        customer: {
          id: validUuid,
          name: "Sarah",
          email: "sarah@example.com",
          phone: "+966501234567",
        },
        items: [
          {
            id: validUuid,
            title: "Silk Abaya",
            sizeLabel: "M",
            imageUrl: "/products/silk.webp",
            quantity: 1,
            unitPrice: 500,
            totalPrice: 500,
          },
        ],
        statusHistory: [
          {
            id: validUuid,
            status: "pending",
            note: "Order created",
            occurredAt: new Date(),
          },
        ],
      };

      const serialized = serializeOrderDetail(detail);
      expect(serialized.items).toHaveLength(1);
      expect(serialized.items[0].title).toBe("Silk Abaya");
    });
  });
});
