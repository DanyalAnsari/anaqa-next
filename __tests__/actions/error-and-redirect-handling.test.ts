import { describe, it, expect, vi, beforeEach } from "vitest";
import { redirect } from "next/navigation";

const { mockRequireAdmin, mockRequireUserSession, mockDb } = vi.hoisted(() => {
  const mockRequireAdmin = vi.fn();
  const mockRequireUserSession = vi.fn();
  const mockDb = {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    transaction: vi.fn(),
  };
  return { mockRequireAdmin, mockRequireUserSession, mockDb };
});

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: mockRequireAdmin,
  requireUserSession: mockRequireUserSession,
}));

vi.mock("@/lib/auth/dal", () => ({
  verifySession: vi.fn().mockResolvedValue({
    isAuth: true,
    userId: "11111111-1111-4111-8111-111111111111",
    role: "customer",
  }),
  getCurrentUser: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: mockDb,
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      updateUser: vi.fn(),
    },
  },
}));

vi.mock("@/lib/storage", () => ({
  saveOptimizedImage: vi.fn(),
  deletePublicFile: vi.fn(),
}));

import { createAddress } from "@/app/account/addresses/_lib/actions";
import { deleteAvatar } from "@/app/account/profile/_lib/actions";
import { deleteReview as deleteAccountReview } from "@/app/account/reviews/_lib/actions";
import { removeFromWaitlist } from "@/app/account/waitlist/_lib/actions";
import { clearWishlist } from "@/app/account/wishlist/_lib/actions";
import { createCategory } from "@/app/admin/categories/_lib/actions";
import { toggleCollectionActive } from "@/app/admin/collections/_lib/actions";
import { deleteCoupon } from "@/app/admin/coupons/_lib/actions";
import { updateCustomerRole } from "@/app/admin/customers/_lib/actions";
import { updateAdminNote } from "@/app/admin/orders/_lib/actions";
import { toggleProductActive } from "@/app/admin/products/_lib/actions";
import { createProduct } from "@/app/admin/products/new/_lib/actions";
import { updateProduct } from "@/app/admin/products/[id]/edit/_lib/actions";
import { approveReview } from "@/app/admin/reviews/_lib/actions";
import { deleteSubscriber } from "@/app/admin/settings/_lib/actions";
import { deleteWaitlistEntry } from "@/app/admin/waitlist/_lib/actions";
import { syncLocalCartToDb } from "@/app/(store)/cart/_lib/actions";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";

function throwNextRedirect(): never {
  redirect("/auth/sign-in");
}

describe("Issues 18 & 27: unstable_rethrow on redirects and no raw errors shown to users", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Issue 18: Redirects from requireUserSession / requireAdmin are rethrown", () => {
    it("rethrows Next.js redirect errors in account actions", async () => {
      mockRequireUserSession.mockImplementation(throwNextRedirect);

      await expect(
        createAddress({
          label: "Home",
          fullName: "Test User",
          phone: "1234567890",
          street: "123 Main St",
          city: "Riyadh",
          state: "Riyadh",
          postalCode: "12345",
          country: "Saudi Arabia",
          isDefault: false,
        }),
      ).rejects.toThrow(/NEXT_REDIRECT/);

      await expect(deleteAvatar()).rejects.toThrow(/NEXT_REDIRECT/);
      await expect(deleteAccountReview(VALID_UUID)).rejects.toThrow(
        /NEXT_REDIRECT/,
      );
      await expect(removeFromWaitlist(VALID_UUID)).rejects.toThrow(
        /NEXT_REDIRECT/,
      );
      await expect(clearWishlist()).rejects.toThrow(/NEXT_REDIRECT/);
    });

    it("rethrows Next.js redirect errors in admin actions", async () => {
      mockRequireAdmin.mockImplementation(throwNextRedirect);

      await expect(
        createCategory({
          name: "Abayas",
          slug: "abayas",
          level: 0,
          sortOrder: 0,
          isActive: true,
        }),
      ).rejects.toThrow(/NEXT_REDIRECT/);

      await expect(toggleCollectionActive(VALID_UUID, true)).rejects.toThrow(
        /NEXT_REDIRECT/,
      );
      await expect(deleteCoupon(VALID_UUID)).rejects.toThrow(/NEXT_REDIRECT/);
      await expect(
        updateCustomerRole({ userId: VALID_UUID, role: "admin" }),
      ).rejects.toThrow(/NEXT_REDIRECT/);
      await expect(
        updateAdminNote({ orderId: VALID_UUID, note: "test" }),
      ).rejects.toThrow(/NEXT_REDIRECT/);
      await expect(toggleProductActive(VALID_UUID, true)).rejects.toThrow(
        /NEXT_REDIRECT/,
      );
      await expect(
        createProduct({
          name: "Silk Abaya",
          price: 100,
          categoryId: VALID_UUID,
          gender: "women",
          tags: [],
          isActive: true,
          isFeatured: false,
          variants: [
            {
              size: "M",
              stock: 5,
              sku: "SKU-1",
              isPrimary: true,
              variantImages: [],
            },
          ],
        }),
      ).rejects.toThrow(/NEXT_REDIRECT/);
      await expect(
        updateProduct(VALID_UUID, {
          name: "Silk Abaya",
          price: 100,
          categoryId: VALID_UUID,
          gender: "women",
          tags: [],
          isActive: true,
          isFeatured: false,
          variants: [
            {
              size: "M",
              stock: 5,
              sku: "SKU-1",
              isPrimary: true,
              variantImages: [],
            },
          ],
        }),
      ).rejects.toThrow(/NEXT_REDIRECT/);
      await expect(approveReview(VALID_UUID)).rejects.toThrow(/NEXT_REDIRECT/);
      await expect(deleteSubscriber(VALID_UUID)).rejects.toThrow(
        /NEXT_REDIRECT/,
      );
      await expect(deleteWaitlistEntry(VALID_UUID)).rejects.toThrow(
        /NEXT_REDIRECT/,
      );
    });
  });

  describe("Issue 27: Raw internal errors are logged and replaced with generic messages", () => {
    it("never exposes raw Error.message to callers in account, admin, and store actions", async () => {
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const secretMsg = "postgres://internal:secret@db:5432 connection refused";

      mockRequireUserSession.mockResolvedValue({
        user: {
          id: VALID_UUID,
          email: "user@example.com",
          name: "User",
          image: null,
        },
        session: { id: "sess-1" },
      });
      mockRequireAdmin.mockResolvedValue({
        user: { id: VALID_UUID, role: "admin" },
        session: { id: "sess-1" },
      });

      mockDb.delete.mockImplementation(() => ({
        where: vi.fn().mockRejectedValue(new Error(secretMsg)),
      }));
      mockDb.update.mockImplementation(() => ({
        set: vi.fn(() => ({
          where: vi.fn().mockRejectedValue(new Error(secretMsg)),
        })),
      }));
      mockDb.insert.mockImplementation(() => ({
        values: vi.fn(() => ({
          onConflictDoNothing: vi.fn().mockRejectedValue(new Error(secretMsg)),
          returning: vi.fn().mockRejectedValue(new Error(secretMsg)),
        })),
      }));

      const wishlistRes = await clearWishlist();
      expect(wishlistRes.success).toBe(false);
      if (!wishlistRes.success) {
        expect(wishlistRes.error).not.toContain("secret");
        expect(wishlistRes.error).toBe("Failed to clear wishlist");
      }

      const customerRes = await updateCustomerRole({
        userId: VALID_UUID,
        role: "admin",
      });
      expect(customerRes.success).toBe(false);
      if (!customerRes.success) {
        expect(customerRes.error).not.toContain("secret");
        expect(customerRes.error).toBe("Unable to update customer role");
      }

      const categoryRes = await createCategory({
        name: "Abayas",
        slug: "abayas",
        level: 0,
        sortOrder: 0,
        isActive: true,
      });
      expect(categoryRes.success).toBe(false);
      if (!categoryRes.success) {
        expect(categoryRes.error).not.toContain("secret");
        expect(categoryRes.error).toBe("Failed to create category");
      }

      const cartSyncRes = await syncLocalCartToDb([]);
      expect(cartSyncRes.success).toBe(false);
      if (!cartSyncRes.success) {
        expect(cartSyncRes.error).not.toContain("secret");
        expect(cartSyncRes.error).toBe("Failed to sync cart");
      }

      expect(errorSpy).toHaveBeenCalled();
      errorSpy.mockRestore();
    });
  });
});
