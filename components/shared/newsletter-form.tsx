"use client";

import { useActionState, useEffect, useRef } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type NewsletterFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

type NewsletterAction = (
  previousState: NewsletterFormState,
  formData: FormData,
) => Promise<NewsletterFormState>;

const initialState: NewsletterFormState = { status: "idle", message: "" };

export function NewsletterForm({ action }: { action: NewsletterAction }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state.status]);

  return (
    <form ref={formRef} action={formAction} className="max-w-md mx-auto">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          name="email"
          type="email"
          placeholder="Your email address"
          autoComplete="email"
          required
          aria-invalid={state.status === "error"}
          disabled={isPending}
          className="h-13 flex-1 px-6 rounded-full border-border bg-background text-sm placeholder:text-muted-foreground/50 placeholder:italic focus-visible:ring-1 focus-visible:ring-gold focus-visible:border-gold transition-colors shadow-xs"
        />
        <Button
          type="submit"
          disabled={isPending}
          className="h-13 px-8 rounded-full text-[11px] uppercase tracking-[0.14em] font-medium shrink-0 group shadow-xs"
        >
          {isPending ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            "Subscribe"
          )}
          {!isPending && <ArrowRight data-icon="inline-end" />}
        </Button>
      </div>
      {state.status !== "idle" && (
        <p
          className={
            state.status === "error"
              ? "mt-3 text-sm text-destructive"
              : "mt-3 text-sm text-foreground"
          }
          aria-live="polite"
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
