import Link from "next/link";
import { redirectIfAuthenticated } from "@/lib/auth/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SignUpForm } from "./_components/sign-up-form";

export default async function SignUpPage() {
  await redirectIfAuthenticated();

  return (
    <div className="fade-in">
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="gap-3 px-0 text-left">
          <CardTitle className="font-serif text-4xl font-light">Create Account</CardTitle>
          <CardDescription>Join the Anāqa community</CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <SignUpForm />
        </CardContent>

        <CardFooter className="flex-col gap-6 px-0">
          <p className="text-xs text-muted-foreground text-center">
            By creating an account, you agree to our{" "}
            <Link href="/terms" className="underline hover:text-foreground">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-foreground">
              Privacy Policy
            </Link>
            .
          </p>

          <Separator />

          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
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
