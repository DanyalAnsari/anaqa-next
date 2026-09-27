import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getUserAddresses,
  getAddressById,
} from "@/app/account/addresses/_lib/queries";
import { db } from "@/database";

vi.mock("@/database", () => {
  const mockDb = {
    query: {
      address: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
    },
  };
  return { db: mockDb };
});

describe("Address DAL Queries", () => {
  const userId = "user-123";
  const addressId = "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d";

  const mockAddress = {
    id: addressId,
    userId,
    label: "home",
    fullName: "Jane Doe",
    phone: "+966501234567",
    street: "123 King Fahd Rd",
    city: "Riyadh",
    state: "Riyadh Province",
    postalCode: "12345",
    country: "SA",
    isDefault: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getUserAddresses", () => {
    it("returns addresses for the given user sorted by default status", async () => {
      vi.mocked(db.query.address.findMany).mockResolvedValue([mockAddress]);

      const result = await getUserAddresses(userId);

      expect(result).toEqual([mockAddress]);
      expect(db.query.address.findMany).toHaveBeenCalledTimes(1);
    });
  });

  describe("getAddressById", () => {
    it("returns address when found with valid UUID and ownership", async () => {
      vi.mocked(db.query.address.findFirst).mockResolvedValue(mockAddress);

      const result = await getAddressById(addressId, userId);

      expect(result).toEqual(mockAddress);
      expect(db.query.address.findFirst).toHaveBeenCalledTimes(1);
    });

    it("returns null for invalid UUID format without querying db", async () => {
      const result = await getAddressById("invalid-id", userId);
      expect(result).toBeNull();
      expect(db.query.address.findFirst).not.toHaveBeenCalled();
    });

    it("returns null when address does not exist", async () => {
      vi.mocked(db.query.address.findFirst).mockResolvedValue(undefined as any);

      const result = await getAddressById(addressId, userId);
      expect(result).toBeNull();
    });
  });
});
