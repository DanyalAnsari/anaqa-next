import { z } from "zod";
import { uuidSchema } from "@/lib/validations/common";

export const reviewActionSchema = z.object({
  id: uuidSchema,
});

export type ReviewActionInput = z.infer<typeof reviewActionSchema>;
