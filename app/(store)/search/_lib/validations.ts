import { z } from "zod";

export const searchParamsSchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
});

export type SearchParamsInput = z.infer<typeof searchParamsSchema>;
