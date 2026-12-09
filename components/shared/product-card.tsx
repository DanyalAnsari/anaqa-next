import Link from "next/link";
import Image from "next/image";
import { Star, Package } from "lucide-react";
import { calculateDiscountPercent, formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { WishlistButton } from "./wishlist-button";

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
  const href = `/products/${product.slug}`;

  return (
    <article className={cn("group relative", className)}>
      <Link
        href={href}
        className="relative block aspect-3/4 overflow-hidden bg-muted"
        tabIndex={-1}
        aria-hidden
      >
        {product.image.filePath ? (
          <Image
            src={product.image.filePath}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            priority={priority}
            className={cn(
              "object-cover transition-transform duration-1000 ease-reveal group-hover:scale-[1.03]",
              isOutOfStock && "grayscale-[60%] opacity-70",
            )}
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Package className="size-8 text-muted-foreground/30" strokeWidth={1} />
          </div>
        )}

        <div className="absolute left-0 top-0 flex flex-col items-start gap-1 p-3">
          {hasDiscount && !isOutOfStock && (
            <span className="bg-brand px-2 py-1 text-[10px] font-medium uppercase leading-none tracking-[0.14em] text-brand-foreground">
              −{discountPercent}%
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-background px-2 py-1 text-[10px] font-medium uppercase leading-none tracking-[0.14em] text-foreground">
              Sold out
            </span>
          )}
        </div>
      </Link>

      <div className="absolute right-2 top-2 z-10">
        <WishlistButton productId={product.id} />
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h3 className="font-sans text-sm font-normal leading-snug">
            <Link
              href={href}
              className="line-clamp-2 underline-offset-4 decoration-1 hover:underline after:absolute after:inset-x-0 after:top-0 after:aspect-3/4"
            >
              {product.name}
            </Link>
          </h3>
          {product.reviewCount > 0 && (
            <p
              className="flex items-center gap-1 text-xs text-muted-foreground"
              aria-label={`Rated ${product.averageRating.toFixed(1)} out of 5 from ${product.reviewCount} ${product.reviewCount === 1 ? "review" : "reviews"}`}
            >
              <Star className="size-3 fill-current" aria-hidden />
              <span aria-hidden>
                {product.averageRating.toFixed(1)} ({product.reviewCount})
              </span>
            </p>
          )}
        </div>

        <div className="shrink-0 text-right">
          <p className="price text-sm">{formatPrice(product.price)}</p>
          {hasDiscount && (
            <p className="price text-xs text-muted-foreground line-through">
              {formatPrice(product.comparePrice!)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div>
      <div className="aspect-3/4 animate-pulse bg-muted" />
      <div className="mt-4 flex justify-between gap-4">
        <div className="h-4 w-3/5 animate-pulse bg-muted" />
        <div className="h-4 w-1/5 animate-pulse bg-muted" />
      </div>
    </div>
  );
}
