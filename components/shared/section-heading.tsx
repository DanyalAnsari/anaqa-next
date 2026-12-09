import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  link?: { href: string; label: string };
  className?: string;
}

/** Storefront section heading: overline, display title and an optional "view all" link. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  link,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h2 className="display-lg">{title}</h2>
        {description && (
          <p className="mt-4 max-w-lg text-muted-foreground">{description}</p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className="group inline-flex shrink-0 items-center gap-2 self-start border-b border-foreground/30 pb-1 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors hover:border-foreground md:self-auto"
        >
          {link.label}
          <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
