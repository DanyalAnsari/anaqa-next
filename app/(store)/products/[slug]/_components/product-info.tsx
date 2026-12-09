import { Star } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface ProductInfoProps {
  product: {
    name: string;
    shortDescription: string | null;
    price: number;
    comparePrice: number | null;
    averageRating: number;
    reviewCount: number;
    totalStock: number;
    category: { name: string; slug: string } | null;
    gender: string;
  };
}

export function ProductInfo({ product }: ProductInfoProps) {
  const hasDiscount =
    product.comparePrice !== null && product.comparePrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.comparePrice!) * 100)
    : 0;

  return (
    <div>
      <p className="eyebrow">
        {[product.category?.name, product.gender].filter(Boolean).join(" · ")}
      </p>

      <h1 className="display-md mt-4">{product.name}</h1>

      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="price text-xl">{formatPrice(product.price)}</span>
        {hasDiscount && (
          <>
            <span className="price text-muted-foreground line-through">
              {formatPrice(product.comparePrice!)}
            </span>
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-brand">
              {discountPercent}% off
            </span>
          </>
        )}
      </div>

      {product.reviewCount > 0 && (
        <a
          href="#reviews"
          className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <span className="flex" aria-hidden>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={
                  i <= Math.round(product.averageRating)
                    ? "size-3.5 fill-foreground text-foreground"
                    : "size-3.5 text-foreground/25"
                }
              />
            ))}
          </span>
          <span className="underline-offset-4 hover:underline">
            {product.averageRating.toFixed(1)} · {product.reviewCount}{" "}
            {product.reviewCount === 1 ? "review" : "reviews"}
          </span>
        </a>
      )}

      {product.shortDescription && (
        <p className="mt-6 text-muted-foreground">{product.shortDescription}</p>
      )}
    </div>
  );
}
