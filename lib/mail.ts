import "server-only";
import { Resend } from "resend";
import { createElement } from "react";
import { User } from "better-auth";
import {
  VerificationEmail,
  PasswordResetEmail,
  PasswordChangedEmail,
  OrderConfirmationEmail,
} from "@/components/emails";
import type { OrderConfirmationEmailProps } from "@/components/emails/order-confirmation";

interface TokenEmailData {
  user: User;
  token?: string;
  url: string;
}

const resend = new Resend(process.env.RESEND_API_KEY || "re_dummy_for_testing");

interface SendMailOptions {
  to: string | string[];
  subject: string;
  react: React.ReactElement;
}

const sendMail = async ({ to, subject, react }: SendMailOptions) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(`[DEV MAIL] Resend API key missing. Email not sent to: ${Array.isArray(to) ? to.join(", ") : to}. Subject: ${subject}`);
    return;
  }

  const from = process.env.EMAIL_FROM ?? "Anāqa <noreply@anaqa.com>";

  try {
    const { error } = await resend.emails.send({
      from,
      to,
      subject,
      react,
    });
    if (error) {
      console.error(`Failed to send email to ${to}:`, error);
    }
  } catch (error) {
    console.error(`Failed to send email to ${to}:`, error);
  }
};

export const sendVerificationOtp = async (
  email: string,
  otp: string,
): Promise<void> => {
  await sendMail({
    to: email,
    subject: "Your Verification Code – Anāqa",
    react: createElement(VerificationEmail, { otp }),
  });
};

export const sendPasswordResetEmail = async ({
  user,
  url,
}: TokenEmailData): Promise<void> => {
  await sendMail({
    to: user.email,
    subject: "Reset Your Password",
    react: createElement(PasswordResetEmail, {
      firstName: user.name.split(" ")[0],
      resetUrl: url,
    }),
  });
};

export const sendPasswordChangedEmail = async (
  email: string,
  firstName?: string,
): Promise<void> => {
  await sendMail({
    to: email,
    subject: "Your Password Has Been Changed",
    react: createElement(PasswordChangedEmail, { firstName }),
  });
};

export async function sendNewsletterEmail(
  to: string,
  subject: string,
  content: string,
) {
  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "Anaqa <noreply@anaqa.com>",
    to,
    subject,
    html: `<div style="font-family:Arial,sans-serif;white-space:pre-wrap">${content.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!)}</div>`,
  });

  if (result.error) {
    throw new Error(`Resend error: ${result.error.message}`);
  }

  return result;
}

export async function sendOrderConfirmationEmail(
  to: string,
  data: OrderConfirmationEmailProps,
): Promise<void> {
  await sendMail({
    to,
    subject: `Order Confirmed #${data.orderNumber} – Anāqa`,
    react: createElement(OrderConfirmationEmail, data),
  });
}

