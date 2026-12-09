"use client";

import { useActionState, useEffect, useRef } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import {
  subscribeNewsletter,
  type NewsletterFormState,
} from "@/lib/newsletter/actions";
import { cn } from "@/lib/utils";

const initialState: NewsletterFormState = { status: "idle", message: "" };

export function NewsletterForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    subscribeNewsletter,
    initialState,
  );

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state.status]);

  return (
    <form ref={formRef} action={formAction} className={cn("w-full", className)}>
      <div className="flex items-center border-b border-foreground/30 transition-colors focus-within:border-foreground">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          required
          aria-invalid={state.status === "error"}
          disabled={isPending}
          className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={isPending}
          aria-label="Subscribe"
          className="group flex h-12 items-center gap-2 pl-4 text-[11px] font-medium uppercase tracking-[0.16em] disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              Subscribe
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
      <p
        className={cn(
          "mt-3 min-h-5 text-xs",
          state.status === "error" ? "text-destructive" : "text-muted-foreground",
        )}
        aria-live="polite"
      >
        {state.status === "idle"
          ? "Unsubscribe anytime."
          : state.message}
      </p>
    </form>
  );
}
