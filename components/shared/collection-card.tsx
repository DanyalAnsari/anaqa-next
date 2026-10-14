// components/shared/collection-card.tsx
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CollectionData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageFilePath: string;
}

interface CollectionCardProps {
  collection: CollectionData;
  variant?: "default" | "large" | "overlay";
  className?: string;
}

export function CollectionCard({
  collection,
  variant = "default",
  className,
}: CollectionCardProps) {
  /* ── Overlay variant ── */
  if (variant === "overlay") {
    return (
      <Link
        href={`/collections/${collection.slug}`}
        className={cn(
          "group relative block overflow-hidden rounded-2xl shadow-xs hover:shadow-md transition-shadow duration-500",
          "aspect-[4/5]",
          className,
        )}
      >
        {/* Image with luxury zoom */}
        <Image
          src={collection.imageFilePath}
          alt={collection.name}
          width={600}
          height={750}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[900ms] ease-luxury group-hover:will-change-transform group-hover:scale-[1.06]"
        />

        {/* Multi-layer gradient — depth and readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Content — bottom aligned, editorial */}
        <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
          {/* Gold accent line — reveals on hover */}
          <div className="w-0 group-hover:w-10 h-px bg-gold transition-all duration-500 ease-reveal mb-4" />

          {/* Collection name — serif, editorial */}
          <h3
            className="text-white text-xl md:text-2xl font-medium leading-[1.15] tracking-[-0.02em] mb-2 translate-y-1 group-hover:translate-y-0 transition-transform duration-500 ease-reveal"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            {collection.name}
          </h3>

          {/* Description — fades in on hover */}
          {collection.description && (
            <p className="text-sm text-white/60 leading-relaxed line-clamp-2 max-w-[280px] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500 delay-75 ease-reveal mb-4">
              {collection.description}
            </p>
          )}

          {/* CTA — minimal, text link with underline reveal */}
          <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/70 group-hover:text-white transition-colors duration-300">
            <span className="relative">
              Explore
              <span className="absolute left-0 -bottom-px w-0 group-hover:w-full h-px bg-white/50 transition-all duration-400 ease-reveal" />
            </span>
            <ArrowRight className="h-3 w-3 -translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 delay-100" />
          </span>
        </div>

        {/* Top-right index label — editorial convention */}
        <div className="absolute top-5 right-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Collection
          </span>
        </div>
      </Link>
    );
  }

  /* ── Large / banner variant ── */
  if (variant === "large") {
    return (
      <Link
        href={`/collections/${collection.slug}`}
        className={cn(
          "group relative block aspect-video md:aspect-[21/9] overflow-hidden rounded-3xl shadow-sm hover:shadow-md transition-shadow duration-500",
          className,
        )}
      >
        <Image
          src={collection.imageFilePath}
          alt={collection.name}
          width={1200}
          height={514}
          priority
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-luxury group-hover:scale-[1.04]"
        />

        {/* Gradient — directional, editorial */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />

        <div className="absolute inset-0 flex flex-col justify-center p-8 md:p-14 lg:p-20">
          <div className="max-w-lg space-y-5">
            {/* Overline with gold bar */}
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-gold" />
              <span className="text-[11px] uppercase tracking-[0.18em] text-white/50 font-medium">
                Collection
              </span>
            </div>

            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-medium text-white leading-[1.08] tracking-[-0.025em]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {collection.name}
            </h2>

            {collection.description && (
              <p className="text-white/65 leading-[1.75] line-clamp-2 max-w-sm">
                {collection.description}
              </p>
            )}

            <span className="inline-flex items-center gap-2 text-sm tracking-[0.08em] uppercase text-white group">
              <span className="border-b border-white/30 pb-0.5 group-hover:border-white/70 transition-colors duration-300">
                Explore Collection
              </span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform duration-300" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  /* ── Default variant ── */
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className={cn("group block", className)}
    >
      {/* Image container */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary mb-5 shadow-xs hover:shadow-sm transition-shadow">
        <Image
          src={collection.imageFilePath}
          alt={collection.name}
          width={600}
          height={450}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-[1.05]"
        />
        {/* Subtle bottom gradient for definition */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Text — minimal, editorial */}
      <div className="space-y-1.5">
        <h3
          className="text-base font-medium leading-snug tracking-[-0.01em] group-hover:text-foreground/70 transition-colors duration-300"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {collection.name}
        </h3>
        {collection.description && (
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {collection.description}
          </p>
        )}

        {/* Underline CTA — appears on hover */}
        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground group-hover:text-foreground transition-colors duration-300 pt-1">
          View
          <ArrowRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
        </span>
      </div>
    </Link>
  );
}
