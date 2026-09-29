import { z } from "zod";

export const updateReviewMutationSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Please select a rating")
    .max(5, "Rating must be at most 5"),
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(100, "Title must be under 100 characters"),
  comment: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters")
    .max(1000, "Review must be under 1000 characters"),
});

export type UpdateReviewInput = z.input<typeof updateReviewMutationSchema>;
export type UpdateReviewOutput = z.infer<typeof updateReviewMutationSchema>;
