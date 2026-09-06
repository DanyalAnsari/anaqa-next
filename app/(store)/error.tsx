"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="container-narrow flex min-h-96 flex-col items-center justify-center gap-5 py-16 text-center">
      <AlertCircle className="size-10 text-destructive" />
      <div>
        <h1 className="text-2xl font-medium">Something went wrong</h1>
        <p className="mt-2 text-muted-foreground">
          Please try again. If this continues, contact support.
        </p>
      </div>
      <div className="flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" asChild>
          <Link href="/shop">Continue shopping</Link>
        </Button>
      </div>
    </div>
  );
}
