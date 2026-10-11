"use server";

import { db } from "@/database";
import { newsletter } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/server";
import { sendNewsletterEmail } from "@/lib/mail";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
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
): Promise<ActionResult<{ sent: number }>> {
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

    for (let index = 0; index < subscribers.length; index += 25) {
      await Promise.all(
        subscribers
          .slice(index, index + 25)
          .map(({ email }) =>
            sendNewsletterEmail(email, message.subject, message.content),
          ),
      );
    }

    return { success: true, data: { sent: subscribers.length } };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to send newsletter",
    };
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
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to unsubscribe",
    };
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
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to resubscribe",
    };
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
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to delete subscriber",
    };
  }
}
