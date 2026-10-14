import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";
import { newsletter } from "@/database/schemas";

export const newsletterInsertSchema = createInsertSchema(newsletter, {
  email: z.string().trim().toLowerCase().pipe(z.email("Please provide a valid email address")),
}).pick({
  email: true,
});

export type NewsletterInput = z.infer<typeof newsletterInsertSchema>;

export const storeSearchQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  category: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(12),
});

export type StoreSearchQuery = z.infer<typeof storeSearchQuerySchema>;
