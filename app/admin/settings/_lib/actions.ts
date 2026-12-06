"use server";

import { db } from "@/database";
import { newsletter } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { requireAdmin } from "@/lib/auth/server";
import { sendNewsletterEmail } from "@/lib/mail";
import {
  handleActionError,
  ValidationError,
  NotFoundError,
} from "@/lib/errors";
import {
  sendNewsletterSchema,
  subscriberActionSchema,
  type SendNewsletterInput,
} from "./validations";
import type { ActionResult } from "@/types";

function revalidateSettings() {
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
}

export async function sendNewsletter(
  input: SendNewsletterInput,
): Promise<ActionResult<{ sent: number; failed: number }>> {
  try {
    await requireAdmin();

    const parsed = sendNewsletterSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid newsletter payload",
      );
    }
    const message = parsed.data;

    const subscribers = await db
      .select({ email: newsletter.email })
      .from(newsletter)
      .where(eq(newsletter.isActive, true));

    if (!subscribers.length) {
      return { success: false, error: "No active subscribers" };
    }

    let sent = 0;
    let failed = 0;

    for (let index = 0; index < subscribers.length; index += 25) {
      const batch = subscribers.slice(index, index + 25);
      const results = await Promise.allSettled(
        batch.map(({ email }) =>
          sendNewsletterEmail(email, message.subject, message.content),
        ),
      );

      for (const res of results) {
        if (res.status === "fulfilled") {
          sent++;
        } else {
          failed++;
          console.error("Failed to send newsletter email:", res.reason);
        }
      }
    }

    return { success: true, data: { sent, failed } };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Failed to send newsletter");
  }
}

export async function unsubscribeUser(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = subscriberActionSchema.safeParse({ id });
    if (!parsed.success) throw new ValidationError("Invalid subscriber ID");

    const [updated] = await db
      .update(newsletter)
      .set({ isActive: false, unsubscribedAt: new Date() })
      .where(eq(newsletter.id, parsed.data.id))
      .returning({ id: newsletter.id });

    if (!updated) {
      throw new NotFoundError("Subscriber", parsed.data.id);
    }

    revalidateSettings();
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Failed to unsubscribe");
  }
}

export async function resubscribeUser(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = subscriberActionSchema.safeParse({ id });
    if (!parsed.success) throw new ValidationError("Invalid subscriber ID");

    const [updated] = await db
      .update(newsletter)
      .set({ isActive: true, unsubscribedAt: null })
      .where(eq(newsletter.id, parsed.data.id))
      .returning({ id: newsletter.id });

    if (!updated) {
      throw new NotFoundError("Subscriber", parsed.data.id);
    }

    revalidateSettings();
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Failed to resubscribe");
  }
}

export async function deleteSubscriber(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = subscriberActionSchema.safeParse({ id });
    if (!parsed.success) throw new ValidationError("Invalid subscriber ID");

    await db.delete(newsletter).where(eq(newsletter.id, parsed.data.id));

    revalidateSettings();
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Failed to delete subscriber");
  }
}
