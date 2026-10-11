"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Loader2, Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";

import { registerSchema, type RegisterInput } from "../_lib/validation";
import { authClient } from "@/lib/auth-client";

export function SignUpForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  async function onSubmit(data: RegisterInput) {
    setIsLoading(true);
    try {
      await authClient.signUp.email({
        name: data.name,
        email: data.email,
        password: data.password,
        fetchOptions: {
          onSuccess: async () => {
            sessionStorage.setItem("pendingVerificationEmail", data.email);
            toast.success("Account created!", {
              description: "Please check your email to verify your account.",
            });
            router.push("/auth/verify-email");
          },
          onError: (ctx) => {
            toast.error(ctx.error.message ?? "Registration failed");
          },
        },
      });
    } catch {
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Full Name */}
      <Controller
        name="name"
        control={control}
        render={({ field, fieldState: { error } }) => (
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input
              {...field}
              id="name"
              type="text"
              placeholder="John Doe"
              autoComplete="name"
              disabled={busy}
              aria-invalid={!!error}
            />
            <FieldError>{error?.message}</FieldError>
          </Field>
        )}
      />

      {/* Email */}
      <Controller
        name="email"
        control={control}
        render={({ field, fieldState: { error } }) => (
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="email">Email address</FieldLabel>
            <Input
              {...field}
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              disabled={busy}
              aria-invalid={!!error}
            />
            <FieldError>{error?.message}</FieldError>
          </Field>
        )}
      />

      {/* Password */}
      <Controller
        name="password"
        control={control}
        render={({ field, fieldState: { error } }) => (
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <div className="relative">
              <Input
                {...field}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="new-password"
                disabled={busy}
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
            <FieldDescription>
              Must be at least 8 characters with uppercase, lowercase, number &
              special character.
            </FieldDescription>
            <FieldError>{error?.message}</FieldError>
          </Field>
        )}
      />

      {/* Confirm Password */}
      <Controller
        name="confirmPassword"
        control={control}
        render={({ field, fieldState: { error } }) => (
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <Input
              {...field}
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
              disabled={busy}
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
        disabled={busy}
      >
        {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {busy ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
