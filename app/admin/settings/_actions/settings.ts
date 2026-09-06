"use server";

import { db } from "@/database";
import { newsletter } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { sendNewsletterEmail } from "@/lib/mail";
import { uuidSchema } from "@/lib/validations/common";
import { z } from "zod";

type Result<T = void> =
  { success: true; data?: T } | { success: false; error: string };
const newsletterSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1).max(20_000),
});

export async function sendNewsletter(
  subject: string,
  content: string,
): Promise<Result<{ sent: number }>> {
  try {
    await requireAdmin();
    const message = newsletterSchema.parse({ subject, content });
    const subscribers = await db
      .select({ email: newsletter.email })
      .from(newsletter)
      .where(eq(newsletter.isActive, true));
    if (!subscribers.length)
      return { success: false, error: "No active subscribers" };
    for (let index = 0; index < subscribers.length; index += 25)
      await Promise.all(
        subscribers
          .slice(index, index + 25)
          .map(({ email }) =>
            sendNewsletterEmail(email, message.subject, message.content),
          ),
      );
    return { success: true, data: { sent: subscribers.length } };
  } catch (error) {
    console.error("Newsletter delivery failed:", error);
    return { success: false, error: "Failed to send newsletter" };
  }
}
export async function unsubscribeUser(id: string): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db
      .update(newsletter)
      .set({ isActive: false, unsubscribedAt: new Date() })
      .where(eq(newsletter.id, id));
    revalidatePath("/admin/settings");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to unsubscribe" };
  }
}
export async function resubscribeUser(id: string): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db
      .update(newsletter)
      .set({ isActive: true, unsubscribedAt: null })
      .where(eq(newsletter.id, id));
    revalidatePath("/admin/settings");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to resubscribe" };
  }
}
export async function deleteSubscriber(id: string): Promise<Result> {
  try {
    await requireAdmin();
    uuidSchema.parse(id);
    await db.delete(newsletter).where(eq(newsletter.id, id));
    revalidatePath("/admin/settings");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete subscriber" };
  }
}
