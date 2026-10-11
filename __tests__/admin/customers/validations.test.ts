import { describe, it, expect } from "vitest";
import { updateCustomerRoleSchema } from "@/app/admin/customers/_lib/validations";
import {
  serializeCustomerItems,
  serializeCustomerStats,
  serializeCustomerDetail,
} from "@/app/admin/customers/_lib/dto";

describe("Customer Validations & DTO", () => {
  const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  describe("updateCustomerRoleSchema", () => {
    it("validates valid admin and customer roles", () => {
      const validAdmin = {
        userId: validUuid,
        role: "admin",
      };
      const validCustomer = {
        userId: validUuid,
        role: "customer",
      };

      expect(updateCustomerRoleSchema.safeParse(validAdmin).success).toBe(true);
      expect(updateCustomerRoleSchema.safeParse(validCustomer).success).toBe(true);
    });

    it("rejects unauthorized roles or invalid UUIDs", () => {
      const invalidRole = {
        userId: validUuid,
        role: "superadmin",
      };
      const invalidUuid = {
        userId: "123",
        role: "admin",
      };

      expect(updateCustomerRoleSchema.safeParse(invalidRole).success).toBe(false);
      expect(updateCustomerRoleSchema.safeParse(invalidUuid).success).toBe(false);
    });
  });

  describe("DTO serializers", () => {
    it("serializes customer item rows", () => {
      const row = {
        id: validUuid,
        name: "Amina Al-Mansoor",
        email: "amina@example.com",
        image: null,
        phone: "+966501234567",
        role: "customer",
        banned: false,
        banReason: null,
        banExpires: null,
        emailVerified: true,
        createdAt: new Date(),
        ordersCount: 3,
        totalSpent: 1250,
      };

      const serialized = serializeCustomerItems([row]);
      expect(serialized).toHaveLength(1);
      expect(serialized[0].name).toBe("Amina Al-Mansoor");
      expect(serialized[0].totalSpent).toBe(1250);
    });

    it("serializes customer stats", () => {
      const stats = {
        total: 100,
        active: 95,
        banned: 5,
        verified: 80,
        admins: 3,
      };

      const serialized = serializeCustomerStats(stats);
      expect(serialized.total).toBe(100);
      expect(serialized.banned).toBe(5);
    });

    it("serializes detailed customer view", () => {
      const detail = {
        id: validUuid,
        name: "Amina",
        email: "amina@example.com",
        image: null,
        phone: null,
        role: "customer",
        banned: false,
        banReason: null,
        banExpires: null,
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        ordersCount: 1,
        totalSpent: 400,
        addresses: [
          {
            id: validUuid,
            label: "Home",
            fullName: "Amina Al-Mansoor",
            phone: "+966501234567",
            street: "King Fahd Rd",
            city: "Riyadh",
            state: "Riyadh",
            postalCode: "12345",
            country: "Saudi Arabia",
            isDefault: true,
          },
        ],
        recentOrders: [
          {
            id: validUuid,
            orderNumber: "ORD-1001",
            status: "delivered",
            paymentStatus: "paid",
            total: 400,
            itemsCount: 2,
            createdAt: new Date(),
          },
        ],
        reviewsCount: 1,
        wishlistCount: 4,
      };

      const serialized = serializeCustomerDetail(detail);
      expect(serialized.addresses).toHaveLength(1);
      expect(serialized.recentOrders[0].orderNumber).toBe("ORD-1001");
    });
  });
});
