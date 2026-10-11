import { z } from "zod";
import { uuidSchema } from "@/lib/validations/common";

export const waitlistActionSchema = z.object({
  id: uuidSchema,
});

export type WaitlistActionInput = z.infer<typeof waitlistActionSchema>;
