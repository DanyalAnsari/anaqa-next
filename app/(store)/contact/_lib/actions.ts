"use server";

import { db } from "@/database";
import { contactMessage } from "@/database/schemas";
import { contactFormSchema, type ContactFormInput } from "./validations";
import type { ActionResult } from "@/types";
import { isAppError, ValidationError } from "@/lib/errors";

export async function submitContactForm(
  data: ContactFormInput,
): Promise<ActionResult> {
  try {
    const parsed = contactFormSchema.safeParse(data);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid form input",
      );
    }

    await db.insert(contactMessage).values(parsed.data);

    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    console.error("submitContactForm error:", error);
    return {
      success: false,
      error: "Failed to send message. Please try again later.",
    };
  }
}
