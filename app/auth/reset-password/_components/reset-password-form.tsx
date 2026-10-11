"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, CheckCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

import { authClient } from "@/lib/auth-client";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "../_lib/validation";
import Link from "next/link";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const { setError } = form;

  useEffect(() => {
    if (!token) {
      setError("password", {
        type: "manual",
        message: "Missing reset token. Please use the link from your email.",
      });
    }
  }, [token, setError]);

  async function onSubmit(data: ResetPasswordInput) {
    if (!token) {
      toast.error("Invalid or missing reset token");
      return;
    }

    setIsLoading(true);
    try {
      const { error: apiError } = await authClient.resetPassword({
        newPassword: data.password,
        token,
      });

      if (apiError) {
        toast.error(
          apiError.message ?? "Failed to reset password. The link may have expired.",
        );
        return;
      }

      setIsSuccess(true);
      toast.success("Password reset successfully!");
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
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

  if (isSuccess) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-800 p-4 text-center">
          <CheckCircle className="mx-auto h-8 w-8 text-green-600 dark:text-green-400 mb-2" />
          <h2 className="font-medium text-green-900 dark:text-green-100">
            Password Reset
          </h2>
          <p className="mt-1 text-xs text-green-700 dark:text-green-300">
            Your password has been reset successfully. You can now sign in with your new
            password.
          </p>
        </div>

        <Button className="w-full bg-foreground text-background hover:bg-foreground/90" asChild>
          <Link href="/auth/sign-in">Sign In</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* New Password */}
      <Controller
        name="password"
        control={control}
        render={({ field, fieldState: { error } }) => (
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="password">New Password</FieldLabel>
            <div className="relative">
              <Input
                {...field}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="new-password"
                disabled={busy || !token}
                className="pr-10"
                aria-invalid={!!error}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <FieldError>{error?.message}</FieldError>
          </Field>
        )}
      />

      {/* Confirm New Password */}
      <Controller
        name="confirmPassword"
        control={control}
        render={({ field, fieldState: { error } }) => (
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="confirmPassword">
              Confirm New Password
            </FieldLabel>
            <Input
              {...field}
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
              disabled={busy || !token}
              aria-invalid={!!error}
            />
            <FieldError>{error?.message}</FieldError>
          </Field>
        )}
      />

      {/* Submit Button */}
      <Button
        type="submit"
        className="w-full bg-foreground text-background hover:bg-foreground/90 cursor-pointer rounded-full h-11"
        disabled={busy || !token}
      >
        {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {busy ? "Resetting password..." : "Reset Password"}
      </Button>
    </form>
  );
}
