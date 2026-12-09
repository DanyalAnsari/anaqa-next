import Link from "next/link";
import { redirectIfAuthenticated } from "@/lib/auth/server";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { ForgotPasswordForm } from "./_components/forgot-password-form";

export default async function ForgotPasswordPage() {
  await redirectIfAuthenticated();

  return (
    <div className="fade-in">
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="gap-3 px-0 text-left">
          <CardTitle className="font-serif text-4xl font-light">Reset Password</CardTitle>
          <CardDescription>
            Enter your email and we&apos;ll send you a reset link
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <ForgotPasswordForm />
        </CardContent>

        <CardFooter className="flex-col gap-6 px-0">
          <Separator />
          <p className="text-sm text-muted-foreground">
            Remember your password?{" "}
            <Link
              href="/auth/sign-in"
              className="font-medium text-foreground hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
