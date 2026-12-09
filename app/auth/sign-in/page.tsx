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

import { SignInForm } from "./_components/sign-in-form";

export default async function SignInPage() {
  await redirectIfAuthenticated();

  return (
    <div className="fade-in">
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="gap-3 px-0 text-left">
          <CardTitle className="font-serif text-4xl font-light">Welcome Back</CardTitle>
          <CardDescription>Sign in to your Anāqa account</CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <SignInForm />
        </CardContent>

        <CardFooter className="flex-col gap-6 px-0">
          <Separator />
          <p className="text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/sign-up"
              className="font-medium text-foreground hover:underline"
            >
              Create one
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
