import { NewsletterForm, type NewsletterFormState } from "./newsletter-form";
import { db } from "@/database";
import { newsletter } from "@/database/schemas";
import { eq } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { revalidatePath } from "next/cache";

import { z } from "zod";
import Waves from "@/components/ui/waves";
import ShinyText from "@/components/ui/shiny-text";

const newsletterInsertSchema = createInsertSchema(newsletter, {
  email: z.email("Enter a valid email address."),
}).pick({ email: true });

export function NewsletterSection() {
  async function subscribeNewsletter(
    _previousState: NewsletterFormState,
    formData: FormData,
  ): Promise<NewsletterFormState> {
    "use server";

    const parsed = newsletterInsertSchema.safeParse({
      email: formData.get("email"),
    });
    if (!parsed.success) {
      return {
        status: "error",
        message: parsed.error.issues[0]?.message ?? "Invalid email address.",
      };
    }

    try {
      const email = parsed.data.email.toLowerCase();
      const [existing] = await db
        .select({ id: newsletter.id })
        .from(newsletter)
        .where(eq(newsletter.email, email))
        .limit(1);

      if (existing) {
        await db
          .update(newsletter)
          .set({ isActive: true, unsubscribedAt: null })
          .where(eq(newsletter.id, existing.id));
      } else {
        await db.insert(newsletter).values({ email });
      }

      revalidatePath("/");
      return { status: "success", message: "You're on the list." };
    } catch (error) {
      console.error("Newsletter subscribe error:", error);
      return {
        status: "error",
        message: "Unable to subscribe. Please try again.",
      };
    }
  }

  return (
    <section className="relative overflow-hidden bg-background">
      <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-30">
        <Waves
          lineColor="rgba(212, 175, 55, 0.22)"
          accentColor="rgba(212, 175, 55, 0.45)"
          backgroundColor="transparent"
          speed={0.8}
          amplitude={28}
          spacing={16}
          mouseInteraction={true}
          mouseRadius={120}
          mouseStrength={0.5}
        />
      </div>
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        aria-hidden
      >
        <span
          className="text-[18vw] font-medium text-foreground/2 tracking-[-0.04em] whitespace-nowrap"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Anāqa
        </span>
      </div>

      <div className="relative py-20 md:py-28 lg:py-36">
        <div className="max-w-xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="h-px w-8 bg-gold" />
            <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground font-medium">
              Newsletter
            </span>
            <span className="h-px w-8 bg-gold" />
          </div>

          <h2
            className="text-2xl md:text-3xl lg:text-4xl font-medium leading-[1.15] tracking-tight mb-4"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            <ShinyText
              text="Stay in the Loop"
              className="font-serif font-medium"
              shineColor="rgba(212, 175, 55, 0.95)"
              speed={3}
            />
          </h2>

          <p className="text-sm md:text-base text-muted-foreground leading-[1.75] mb-10 max-w-sm mx-auto">
            Curated updates on new arrivals, exclusive offers, and styling
            inspiration — never more than twice a month.
          </p>

          <NewsletterForm action={subscribeNewsletter} />

          <p className="text-[11px] text-muted-foreground/60 mt-5 tracking-wide">
            We respect your privacy. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
