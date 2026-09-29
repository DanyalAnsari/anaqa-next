import { describe, it, expect, vi, beforeEach } from "vitest";
import { getUserWaitlist } from "@/app/account/waitlist/_lib/queries";
import { db } from "@/database";

vi.mock("@/database", () => {
  const mockFindMany = vi.fn();
  return {
    db: {
      query: {
        waitlist: {
          findMany: mockFindMany,
        },
      },
    },
  };
});

describe("Waitlist Queries", () => {
  const userId = "11111111-1111-4111-8111-111111111111";
  const waitlistId = "22222222-2222-4222-8222-222222222222";
  const productId = "33333333-3333-4333-8333-333333333333";

  const rawWaitlistItem = {
    id: waitlistId,
    email: "test@example.com",
    productId,
    variantSize: "M",
    notified: false,
    notifiedAt: null,
    createdAt: new Date("2026-01-01T12:00:00Z"),
    product: {
      id: productId,
      name: "Embroidered Kaftan",
      slug: "embroidered-kaftan",
      price: "150.00",
      isActive: true,
      variants: [
        {
          size: "M",
          stock: 3,
          isPrimary: true,
          variantImages: [
            {
              image_path: "/products/kaftan-front.jpg",
              primary: true,
            },
          ],
        },
      ],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches waitlist items, calculates stock and maps images correctly", async () => {
    vi.mocked(db.query.waitlist.findMany).mockResolvedValue([
      rawWaitlistItem as any,
    ]);

    const result = await getUserWaitlist(userId);

    expect(db.query.waitlist.findMany).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(waitlistId);
    expect(result[0].productName).toBe("Embroidered Kaftan");
    expect(result[0].productPrice).toBe(150);
    expect(result[0].currentStock).toBe(3);
    expect(result[0].isBackInStock).toBe(true);
    expect(result[0].imageUrl).toBe("/products/kaftan-front.jpg");
  });

  it("handles out-of-stock and missing variants gracefully", async () => {
    vi.mocked(db.query.waitlist.findMany).mockResolvedValue([
      {
        ...rawWaitlistItem,
        product: {
          ...rawWaitlistItem.product,
          variants: [
            {
              size: "S",
              stock: 0,
              isPrimary: true,
              variantImages: [],
            },
          ],
        },
      } as any,
    ]);

    const result = await getUserWaitlist(userId);

    expect(result[0].currentStock).toBe(0);
    expect(result[0].isBackInStock).toBe(false);
    expect(result[0].imageUrl).toBeNull();
  });
});
