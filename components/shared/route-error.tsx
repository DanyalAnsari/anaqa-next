"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RouteError({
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
    <section
      className="flex min-h-64 flex-col items-start justify-center gap-4"
      role="alert"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">Unable to load this page</h2>
        <p className="text-muted-foreground text-sm">
          Please try again. If the problem persists, contact support.
        </p>
      </div>
      <Button onClick={reset}>
        <RefreshCw data-icon="inline-start" />
        Try again
      </Button>
    </section>
  );
}
