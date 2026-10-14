"use server";

import { contactFormSchema, type ContactFormInput } from "./validations";
import type { ActionResult } from "@/types";

export async function submitContactForm(
  data: ContactFormInput,
): Promise<ActionResult> {
  const parsed = contactFormSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid form input",
    };
  }

  try {
    // Process contact submission (logging / email integration)
    console.info("Contact form received from:", parsed.data.email, "Subject:", parsed.data.subject);

    return { success: true };
  } catch (error) {
    console.error("submitContactForm error:", error);
    return {
      success: false,
      error: "Failed to send message. Please try again later.",
    };
  }
}
