import { describe, it, expect } from "vitest";
import { updateReviewMutationSchema } from "@/app/account/reviews/_lib/validations";

describe("Review Validation Schemas", () => {
  it("validates valid review update payload", () => {
    const input = {
      rating: 5,
      title: "Great Product",
      comment: "Loved the quality and speedy shipping service.",
    };

    const result = updateReviewMutationSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("fails when rating is outside 1-5 range", () => {
    expect(
      updateReviewMutationSchema.safeParse({
        rating: 0,
        title: "Test",
        comment: "A decent comment length here",
      }).success,
    ).toBe(false);

    expect(
      updateReviewMutationSchema.safeParse({
        rating: 6,
        title: "Test",
        comment: "A decent comment length here",
      }).success,
    ).toBe(false);
  });

  it("fails when title is too short or too long", () => {
    expect(
      updateReviewMutationSchema.safeParse({
        rating: 4,
        title: "a",
        comment: "A decent comment length here",
      }).success,
    ).toBe(false);

    expect(
      updateReviewMutationSchema.safeParse({
        rating: 4,
        title: "a".repeat(101),
        comment: "A decent comment length here",
      }).success,
    ).toBe(false);
  });

  it("fails when comment is less than 10 characters or more than 1000", () => {
    expect(
      updateReviewMutationSchema.safeParse({
        rating: 4,
        title: "Great Abaya",
        comment: "Too short",
      }).success,
    ).toBe(false);

    expect(
      updateReviewMutationSchema.safeParse({
        rating: 4,
        title: "Great Abaya",
        comment: "a".repeat(1001),
      }).success,
    ).toBe(false);
  });
});
