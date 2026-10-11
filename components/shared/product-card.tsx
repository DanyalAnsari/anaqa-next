import Link from "next/link";
import Image from "next/image";
import { Star, Package } from "lucide-react";
import { calculateDiscountPercent, formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ProductCardProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice: number | null;
  averageRating: number;
  reviewCount: number;
  totalStock: number;
  image: {
    filePath: string;
    altText: string;
  };
}

interface ProductCardProps {
  product: ProductCardProduct;
  priority?: boolean;
  className?: string;
}

export function ProductCard({
  product,
  priority = false,
  className,
}: ProductCardProps) {
  const discountPercent = calculateDiscountPercent(
    product.price,
    product.comparePrice,
  );
  const hasDiscount = discountPercent > 0;
  const isOutOfStock = product.totalStock === 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        "group block",
        isOutOfStock && "opacity-60 pointer-events-auto",
        className,
      )}
    >
      {/* ── Image ── */}
      <div className="relative aspect-3/4 overflow-hidden rounded-2xl bg-secondary mb-4 shadow-xs transition-shadow duration-300 group-hover:shadow-md">
        {product.image.filePath ? (
          <Image
            src={product.image.filePath}
            alt={product.image.altText}
            width={400}
            height={533}
            priority={priority}
            className="w-full h-full object-cover transition-transform duration-700 ease-luxury will-change-transform group-hover:scale-[1.06]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-surface-2">
            <Package className="h-10 w-10 text-muted-foreground/15" />
          </div>
        )}

        {/* Hover vignette — adds depth */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500 pointer-events-none" />

        {/* ── Badges — top left, minimal ── */}
        <div className="absolute top-0 left-0 flex flex-col items-start gap-1.5 p-3">
          {hasDiscount && (
            <span className="badge-sale text-[10px] px-2.5 py-0.5 rounded-full">
              −{discountPercent}%
            </span>
          )}
          {isOutOfStock && (
            <span className="inline-flex items-center px-2.5 py-0.5 text-[10px] uppercase tracking-widest font-medium bg-background/90 text-muted-foreground backdrop-blur-sm rounded-full">
              Sold Out
            </span>
          )}
        </div>

        {/* ── Quick view hint — bottom, reveals on hover ── */}
        <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-reveal pointer-events-none">
          <div className="flex items-center justify-center py-2.5 bg-background/92 backdrop-blur-sm text-foreground rounded-xl shadow-xs">
            <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
              View Details
            </span>
          </div>
        </div>
      </div>

      {/* ── Product info ── */}
      <div className="space-y-2">
        {/* Product name — serif, clean */}
        <h3
          className="text-sm font-medium leading-[1.35] line-clamp-2 tracking-[-0.01em] group-hover:text-muted-foreground transition-colors duration-300"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {product.name}
        </h3>

        {/* Rating — inline, subtle */}
        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-3 w-3",
                    i < Math.round(product.averageRating)
                      ? "fill-gold text-gold"
                      : "fill-transparent text-border",
                  )}
                />
              ))}
            </div>
            <span className="text-[11px] text-muted-foreground">
              ({product.reviewCount})
            </span>
          </div>
        )}

        {/* Price — serif numerals, editorial weight */}
        <div className="flex items-baseline gap-2.5">
          <span
            className="text-sm font-medium tracking-[-0.02em]"
            style={{
              fontFamily: "var(--font-serif)",
              fontFeatureSettings: '"tnum" 1, "lnum" 1',
            }}
          >
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span
              className="text-xs text-muted-foreground/60 line-through decoration-1"
              style={{
                fontFamily: "var(--font-serif)",
                fontFeatureSettings: '"tnum" 1, "lnum" 1',
              }}
            >
              {formatPrice(product.comparePrice!)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="aspect-3/4 bg-secondary animate-shimmer" />
      <div className="space-y-2.5">
        <div className="h-4 bg-secondary animate-shimmer w-4/5" />
        <div className="h-3 bg-secondary animate-shimmer w-1/3" />
        <div className="h-4 bg-secondary animate-shimmer w-2/5" />
      </div>
    </div>
  );
}
