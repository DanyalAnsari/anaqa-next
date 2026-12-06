import { describe, it, expect, vi, beforeEach } from "vitest";

const {
  mockUpdate,
  mockDelete,
  mockSelect,
  updateCalls,
  deleteCalls,
} = vi.hoisted(() => {
  const updateCalls: Array<{ table: unknown; values: unknown }> = [];
  const deleteCalls: Array<{ table: unknown }> = [];

  const mockUpdate = vi.fn((table: unknown) => ({
    set: vi.fn((values: unknown) => {
      updateCalls.push({ table, values });
      return {
        where: vi.fn().mockResolvedValue([]),
      };
    }),
  }));

  const mockDelete = vi.fn((table: unknown) => {
    deleteCalls.push({ table });
    return {
      where: vi.fn(() => {
        const returning = vi.fn().mockResolvedValue([
          { productId: "prod-1" },
          { productId: "prod-1" },
          { productId: "prod-2" },
        ]);
        return Object.assign(Promise.resolve([]), { returning });
      }),
    };
  });

  const mockSelect = vi.fn(() => ({
    from: vi.fn(() => ({
      where: vi.fn().mockResolvedValue([{ avg: 4.5, count: 2 }]),
    })),
  }));

  return { mockUpdate, mockDelete, mockSelect, updateCalls, deleteCalls };
});

vi.mock("@/database", () => ({
  db: {
    update: mockUpdate,
    delete: mockDelete,
    select: mockSelect,
  },
}));

vi.mock("better-auth/next-js", () => ({
  nextCookies: vi.fn(() => ({ id: "next-cookies" })),
}));

vi.mock("@/lib/mail", () => ({
  sendPasswordChangedEmail: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  sendVerificationOtp: vi.fn(),
}));

vi.mock("@/lib/cache/revalidate", () => ({
  revalidateStorefrontCatalog: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
}));

import { auth } from "@/lib/auth";
import { revalidateStorefrontCatalog } from "@/lib/cache/revalidate";
import { revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import * as schema from "@/database/schemas";

describe("Issue N15: Account deletion recalculates product ratings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    updateCalls.length = 0;
    deleteCalls.length = 0;
  });

  it("recalculates averageRating and reviewCount for each product affected by deleted reviews", async () => {
    const beforeDelete = auth.options.databaseHooks?.user?.delete?.before;
    expect(beforeDelete).toBeDefined();

    const result = await beforeDelete!({
      id: "user-123",
      email: "user@example.com",
      name: "Test User",
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(result).toBe(false);
    expect(deleteCalls.some((c) => c.table === schema.review)).toBe(true);

    const productUpdates = updateCalls.filter(
      (c) => c.table === schema.product,
    );
    expect(productUpdates).toHaveLength(2);
    expect(productUpdates[0]?.values).toEqual({
      averageRating: "4.5",
      reviewCount: 2,
    });

    expect(revalidateStorefrontCatalog).toHaveBeenCalled();
    expect(revalidateTag).toHaveBeenCalledWith(
      CACHE_TAGS.productReviews("prod-1"),
      "max",
    );
    expect(revalidateTag).toHaveBeenCalledWith(
      CACHE_TAGS.productReviews("prod-2"),
      "max",
    );
  });
});
