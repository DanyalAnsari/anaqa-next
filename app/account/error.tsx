"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="rounded-lg border p-6">
      <h2 className="font-semibold">Unable to load your account</h2>
      <p className="mt-1 text-sm text-muted-foreground">Please try again.</p>
      <Button className="mt-4" onClick={unstable_retry}>
        Try again
      </Button>
    </div>
  );
}
