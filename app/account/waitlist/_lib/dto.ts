import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { product, waitlist } from "@/database/schemas";

export const waitlistBaseSchema = createSelectSchema(waitlist);
export const productBaseSchema = createSelectSchema(product);

export const waitlistItemDtoSchema = waitlistBaseSchema
  .pick({
    id: true,
    email: true,
    productId: true,
    variantSize: true,
    notified: true,
    notifiedAt: true,
    createdAt: true,
  })
  .extend({
    productName: z.string(),
    productSlug: z.string(),
    productPrice: z.coerce.number(),
    productIsActive: z.boolean(),
    imageUrl: z.string().nullable(),
    imageAlt: z.string(),
    currentStock: z.number().int().default(0),
    isBackInStock: z.boolean(),
  });

export type WaitlistItemDTO = z.infer<typeof waitlistItemDtoSchema>;

export function serializeWaitlistItem(item: unknown): WaitlistItemDTO {
  return waitlistItemDtoSchema.parse(item);
}

export function serializeWaitlistItems(items: unknown[]): WaitlistItemDTO[] {
  return items.map(serializeWaitlistItem);
}
