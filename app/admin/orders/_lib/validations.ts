import { z } from "zod";
import { uuidSchema } from "@/lib/validations/common";
import { orderStatusSchema } from "./dto";

export const updateOrderStatusSchema = z.object({
  orderId: uuidSchema,
  status: orderStatusSchema,
  note: z.string().trim().max(2_000).optional(),
  damaged: z.boolean().optional(),
});

export const updateAdminNoteSchema = z.object({
  orderId: uuidSchema,
  note: z.string().trim().max(5_000),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type UpdateAdminNoteInput = z.infer<typeof updateAdminNoteSchema>;
