"use server";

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

    // Process contact submission (logging / email integration)
    console.info("Contact form received from:", parsed.data.email, "Subject:", parsed.data.subject);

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
