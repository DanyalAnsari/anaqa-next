import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/app/account/addresses/_lib/actions";
import { requireUserSession } from "@/lib/auth/server";
import { db } from "@/database";
import { revalidatePath } from "next/cache";

vi.mock("@/lib/auth/server", () => ({
  requireUserSession: vi.fn(),
}));

vi.mock("@/database", () => {
  const mockDb: any = {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  mockDb.transaction = vi.fn(async (callback) => callback(mockDb));
  return { db: mockDb };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Address Server Actions", () => {
  const mockUser = {
    id: "user-123",
    email: "test@example.com",
    name: "Test User",
  };

  const validAddressInput = {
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

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createAddress", () => {
    it("returns validation error for invalid input", async () => {
      const result = await createAddress({
        ...validAddressInput,
        fullName: "",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeDefined();
      }
    });

    it("inserts new address and automatically makes it default if user has no prior address", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const insertChain = {
        values: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ id: "new-addr-1" }]),
      };
      vi.mocked(db.insert).mockReturnValue(insertChain as any);

      const result = await createAddress(validAddressInput);

      expect(result.success).toBe(true);
      expect(insertChain.values).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: mockUser.id,
          isDefault: true,
        }),
      );
      expect(revalidatePath).toHaveBeenCalledWith("/account/addresses");
      expect(revalidatePath).toHaveBeenCalledWith("/account");
    });

    it("unsets other default addresses when creating address with isDefault=true", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: "existing-addr-id" }]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const updateChain = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.update).mockReturnValue(updateChain as any);

      const insertChain = {
        values: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ id: "new-addr-2" }]),
      };
      vi.mocked(db.insert).mockReturnValue(insertChain as any);

      const result = await createAddress({
        ...validAddressInput,
        isDefault: true,
      });

      expect(result.success).toBe(true);
      expect(db.update).toHaveBeenCalled();
    });

    it("handles database insertion errors gracefully", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const insertChain = {
        values: vi.fn().mockReturnThis(),
        returning: vi.fn().mockRejectedValue(new Error("DB connection failure")),
      };
      vi.mocked(db.insert).mockReturnValue(insertChain as any);

      const result = await createAddress(validAddressInput);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Failed to create address");
      }
    });
  });

  describe("updateAddress", () => {
    it("returns validation error for invalid UUID", async () => {
      const result = await updateAddress("not-a-uuid", validAddressInput);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Invalid address ID");
      }
    });

    it("returns validation error for invalid field values", async () => {
      const result = await updateAddress(
        "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        {
          ...validAddressInput,
          postalCode: "",
        },
      );
      expect(result.success).toBe(false);
    });

    it("updates address and revalidates paths on success", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const updateChain = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        returning: vi
          .fn()
          .mockResolvedValue([{ id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d" }]),
      };
      vi.mocked(db.update).mockReturnValue(updateChain as any);

      const result = await updateAddress(
        "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        validAddressInput,
      );

      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/account/addresses");
      expect(revalidatePath).toHaveBeenCalledWith("/account");
    });

    it("returns not found error if address to update does not exist or belong to user", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const updateChain = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.update).mockReturnValue(updateChain as any);

      const result = await updateAddress(
        "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        validAddressInput,
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("not found");
      }
    });
  });

  describe("deleteAddress", () => {
    it("returns validation error for invalid UUID", async () => {
      const result = await deleteAddress("invalid-id");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Invalid address ID");
      }
    });

    it("deletes address and revalidates paths on success", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const deleteChain = {
        where: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ isDefault: false }]),
      };
      vi.mocked(db.delete).mockReturnValue(deleteChain as any);

      const result = await deleteAddress(
        "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      );

      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/account/addresses");
      expect(revalidatePath).toHaveBeenCalledWith("/account");
    });

    it("reassigns default to next remaining address if deleted address was default", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const deleteChain = {
        where: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([{ isDefault: true }]),
      };
      vi.mocked(db.delete).mockReturnValue(deleteChain as any);

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: "next-addr-id" }]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const updateChain = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.update).mockReturnValue(updateChain as any);

      const result = await deleteAddress(
        "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      );

      expect(result.success).toBe(true);
      expect(db.update).toHaveBeenCalled();
    });

    it("returns not found if address does not exist", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const deleteChain = {
        where: vi.fn().mockReturnThis(),
        returning: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.delete).mockReturnValue(deleteChain as any);

      const result = await deleteAddress(
        "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("not found");
      }
    });
  });

  describe("setDefaultAddress", () => {
    it("returns validation error for invalid UUID", async () => {
      const result = await setDefaultAddress("bad-uuid");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe("Invalid address ID");
      }
    });

    it("sets default address and revalidates paths on success", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi
          .fn()
          .mockResolvedValue([{ id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d" }]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const updateChain = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue({}),
      };
      vi.mocked(db.update).mockReturnValue(updateChain as any);

      const result = await setDefaultAddress(
        "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      );

      expect(result.success).toBe(true);
      expect(revalidatePath).toHaveBeenCalledWith("/account/addresses");
      expect(revalidatePath).toHaveBeenCalledWith("/account");
    });

    it("returns not found if setting default on non-existent address", async () => {
      vi.mocked(requireUserSession).mockResolvedValue({
        user: mockUser as any,
        session: {} as any,
      });

      const selectChain = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([]),
      };
      vi.mocked(db.select).mockReturnValue(selectChain as any);

      const result = await setDefaultAddress(
        "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("not found");
      }
    });
  });
});
