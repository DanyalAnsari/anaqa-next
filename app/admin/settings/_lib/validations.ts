import { z } from "zod";
import { uuidSchema } from "@/lib/validations/common";

export const sendNewsletterSchema = z.object({
  subject: z.string().trim().min(1, "Subject is required").max(200),
  content: z.string().trim().min(1, "Content is required").max(20_000),
});

export const subscriberActionSchema = z.object({
  id: uuidSchema,
});

export type SendNewsletterInput = z.infer<typeof sendNewsletterSchema>;
export type SubscriberActionInput = z.infer<typeof subscriberActionSchema>;
