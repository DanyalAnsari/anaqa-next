import { describe, it, expect } from "vitest";
import { categoryMutationSchema } from "@/app/admin/categories/_lib/validations";

describe("Admin Category Validations", () => {
  it("validates a standard category payload", () => {
    const res = categoryMutationSchema.safeParse({
      name: "Abayas",
      slug: "abayas",
      description: "Traditional and modern abayas.",
      sortOrder: 1,
      isActive: true,
    });
    expect(res.success).toBe(true);
  });

  it("rejects name shorter than 2 characters", () => {
    const res = categoryMutationSchema.safeParse({
      name: "A",
    });
    expect(res.success).toBe(false);
  });

  it("validates parent category UUID", () => {
    const res = categoryMutationSchema.safeParse({
      name: "Embroidered Abayas",
      parentCategoryId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
      level: 1,
    });
    expect(res.success).toBe(true);
  });

  it("rejects invalid parent category UUID", () => {
    const res = categoryMutationSchema.safeParse({
      name: "Embroidered Abayas",
      parentCategoryId: "invalid-uuid",
    });
    expect(res.success).toBe(false);
  });
});
