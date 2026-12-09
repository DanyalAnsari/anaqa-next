import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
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
  index?: number;
  className?: string;
}

const ImageLayer = ({
  src,
  sizes,
  priority,
}: {
  src: string;
  sizes: string;
  priority?: boolean;
}) => (
  <Image
    src={src}
    alt=""
    fill
    sizes={sizes}
    priority={priority}
    className="object-cover transition-transform duration-[1200ms] ease-reveal group-hover:scale-[1.03]"
  />
);

export function CollectionCard({
  collection,
  variant = "default",
  index,
  className,
}: CollectionCardProps) {
  const href = `/collections/${collection.slug}`;
  const label =
    index === undefined ? "Collection" : `No. ${String(index + 1).padStart(2, "0")}`;

  if (variant === "default") {
    return (
      <Link href={href} className={cn("group block", className)}>
        <div className="relative aspect-4/5 overflow-hidden bg-muted">
          <ImageLayer
            src={collection.imageFilePath}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        </div>
        <div className="mt-5 flex items-start justify-between gap-4 border-t pt-4">
          <div className="min-w-0">
            <p className="overline">{label}</p>
            <h3 className="mt-2 font-serif text-2xl">{collection.name}</h3>
            {collection.description && (
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                {collection.description}
              </p>
            )}
          </div>
          <ArrowUpRight
            className="mt-1 size-5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            strokeWidth={1.25}
          />
        </div>
      </Link>
    );
  }

  const isLarge = variant === "large";

  return (
    <Link
      href={href}
      className={cn(
        "group relative block overflow-hidden bg-muted text-white",
        isLarge ? "aspect-4/5 sm:aspect-video lg:aspect-[21/9]" : "aspect-4/5",
        className,
      )}
    >
      <ImageLayer
        src={collection.imageFilePath}
        sizes={isLarge ? "100vw" : "(min-width: 1024px) 50vw, 100vw"}
        priority={isLarge}
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex items-end justify-between gap-6",
          isLarge ? "p-6 md:p-12 lg:p-16" : "p-6 md:p-8",
        )}
      >
        <div className="max-w-xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/70">
            {label}
          </p>
          <h3
            className={cn(
              "mt-3 font-serif font-light text-white",
              isLarge ? "text-4xl md:text-6xl" : "text-3xl md:text-4xl",
            )}
          >
            {collection.name}
          </h3>
          {collection.description && (
            <p className="mt-3 line-clamp-2 max-w-md text-sm text-white/75">
              {collection.description}
            </p>
          )}
        </div>
        <span className="hidden shrink-0 items-center gap-2 border-b border-white/40 pb-1 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors group-hover:border-white sm:inline-flex">
          Explore
          <ArrowUpRight className="size-3.5" />
        </span>
      </div>
    </Link>
  );
}
