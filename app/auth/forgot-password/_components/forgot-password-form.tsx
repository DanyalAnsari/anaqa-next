"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Loader2, CheckCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

import { authClient } from "@/lib/auth-client";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "../_lib/validation";

export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(data: ForgotPasswordInput) {
    setIsLoading(true);
    setError(null);
    try {
      const { error: apiError } = await authClient.requestPasswordReset({
        email: data.email,
        redirectTo: "/auth/reset-password",
      });

      if (apiError) {
        setError(
          apiError.message ?? "Failed to send reset email. Please try again.",
        );
        toast.error("Failed to send reset link");
        return;
      }

      setSentEmail(data.email);
      setEmailSent(true);
      toast.success("Password reset email sent!");
    } catch {
      setError("An unexpected error occurred. Please try again later.");
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = form;

  const busy = isLoading || isSubmitting;

  if (emailSent) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-800 p-4 text-center">
          <CheckCircle className="mx-auto h-8 w-8 text-green-600 dark:text-green-400 mb-2" />
          <p className="font-medium text-green-900 dark:text-green-100">
            Check your email
          </p>
          <p className="mt-1 text-xs text-green-700 dark:text-green-300">
            We sent a password reset link to{" "}
            <span className="font-semibold">{sentEmail}</span>
          </p>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Didn&apos;t receive the email? Check your spam folder or{" "}
          <button
            type="button"
            onClick={() => setEmailSent(false)}
            className="text-foreground underline hover:no-underline font-medium"
          >
            try another email
          </button>
        </p>

        <Button variant="outline" className="w-full rounded-full" asChild>
          <Link href="/auth/sign-in">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to sign in
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Email */}
      <Controller
        name="email"
        control={control}
        render={({ field, fieldState: { error: fieldError } }) => (
          <Field data-invalid={!!fieldError}>
            <FieldLabel htmlFor="email">Email address</FieldLabel>
            <Input
              {...field}
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              disabled={busy}
              aria-invalid={!!fieldError}
            />
            <FieldError>{fieldError?.message}</FieldError>
          </Field>
        )}
      />

      {/* Submit */}
      <Button
        type="submit"
        className="w-full bg-foreground text-background hover:bg-foreground/90 cursor-pointer rounded-full h-11"
        disabled={busy}
      >
        {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {busy ? "Sending reset link..." : "Send reset link"}
      </Button>
    </form>
  );
}
