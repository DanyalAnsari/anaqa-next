"use server";

import { eq } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { db } from "@/database";
import { newsletter } from "@/database/schemas";

export type NewsletterFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

const newsletterInsertSchema = createInsertSchema(newsletter, {
  email: z.email("Enter a valid email address."),
}).pick({ email: true });

export async function subscribeNewsletter(
  _previousState: NewsletterFormState,
  formData: FormData,
): Promise<NewsletterFormState> {
  const parsed = newsletterInsertSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid email address.",
    };
  }

  try {
    const email = parsed.data.email.toLowerCase();
    const [existing] = await db
      .select({ id: newsletter.id })
      .from(newsletter)
      .where(eq(newsletter.email, email))
      .limit(1);

    if (existing) {
      await db
        .update(newsletter)
        .set({ isActive: true, unsubscribedAt: null })
        .where(eq(newsletter.id, existing.id));
    } else {
      await db.insert(newsletter).values({ email });
    }

    return { status: "success", message: "You're on the list." };
  } catch (error) {
    console.error("Newsletter subscribe error:", error);
    return {
      status: "error",
      message: "Unable to subscribe. Please try again.",
    };
  }
}
