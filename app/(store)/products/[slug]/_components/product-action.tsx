"use client";

import { useState, useMemo, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Heart,
  ShoppingBag,
  Loader2,
  Check,
  Minus,
  Plus,
  Bell,
  Ruler,
  CheckCircle,
  Share2,
  Copy,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { addToWishlist, joinWaitlist } from "../_actions/product-actions";
import { useCartStore } from "@/components/providers/cart-store-provider";
import { useVariantSelection } from "./variant-selection";

interface Variant {
  id: string;
  size: string;
  stock: number;
  sku: string;
  isPrimary?: boolean;
  variantImages?: Array<{
    image_path: string;
    primary: boolean;
  }>;
}

interface ProductActionsProps {
  product: {
    id: string;
    name: string;
    price: string;
    slug: string;
    isActive: boolean;
    variants: Variant[];
    images?: {
      id: string;
      filePath: string;
      altText: string | null;
      position: number;
    }[];
  };
}

export function ProductActions({ product }: ProductActionsProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(() =>
    product.variants.length === 1 ? product.variants[0].size : null
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [waitlistSubscribed, setWaitlistSubscribed] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [isAddingToCart, startCartTransition] = useTransition();
  const [isAddingToWishlist, startWishlistTransition] = useTransition();
  const [isJoiningWaitlist, startWaitlistTransition] = useTransition();
  const openCartDrawer = useCartStore((s) => s.openDrawer);
  const addToCart = useCartStore((s) => s.addItem);

  const [prevProductId, setPrevProductId] = useState(product.id);
  if (prevProductId !== product.id) {
    setPrevProductId(product.id);
    setSelectedSize(product.variants.length === 1 ? product.variants[0].size : null);
    setQuantity(1);
  }

  const selectedVariant = useMemo(() => {
    if (!selectedSize) return null;
    return product.variants.find((v) => v.size === selectedSize) ?? null;
  }, [product.variants, selectedSize]);

  const selection = useVariantSelection();
  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setQuantity(1);
    const variant = product.variants.find((v) => v.size === size);
    if (variant) selection?.setVariantId(variant.id);
  };

  const maxQuantity = selectedVariant?.stock ?? 0;
  const isOutOfStock = selectedVariant?.stock === 0;

  const handleAddToCart = () => {
    if (!selectedVariant) {
      toast.error("Please select a size");
      return;
    }

    startCartTransition(async () => {
      const result = await addToCart({
        id: selectedVariant.id,
        variantId: selectedVariant.id,
        productId: product.id,
        sku: selectedVariant.sku,
        size: selectedVariant.size,
        quantity,
        price: Number(product.price),
        productName: product.name,
        productSlug: product.slug,
        productIsActive: product.isActive,
        currentStock: selectedVariant.stock ?? 0,
        imageFilePath:
          selectedVariant.variantImages?.find((img) => img.primary)
            ?.image_path ??
          selectedVariant.variantImages?.[0]?.image_path ??
          product.images?.[0]?.filePath ??
          null,
        imageAlt: product.images?.[0]?.altText ?? product.name,
      });
      if (result.success) {
        setJustAdded(true);
        toast.success("Added to your bag", {
          description: product.name,
          action: {
            label: "View bag",
            onClick: () => openCartDrawer(),
          },
        });
        setTimeout(() => setJustAdded(false), 2000);
      } else {
        toast.error(result.error ?? "Failed to add to cart");
      }
    });
  };

  const handleAddToWishlist = () => {
    startWishlistTransition(async () => {
      const result = await addToWishlist(product.id);
      if (result.success) {
        toast.success("Added to wishlist!");
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleJoinWaitlist = () => {
    if (!selectedSize) return;

    startWaitlistTransition(async () => {
      const result = await joinWaitlist(product.id, selectedSize);
      if (result.success) {
        setWaitlistSubscribed(true);
        toast.success("You're on the list!", {
          description: `We'll notify you when ${product.name} (${selectedSize}) is back in stock.`,
        });
      } else {
        if (result.error?.includes("already")) {
          setWaitlistSubscribed(true);
          toast.info("Already on waitlist");
        } else {
          toast.error(result.error);
        }
      }
    });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <div className="space-y-6">
      {product.variants.length > 0 && (
        <fieldset className="space-y-3">
          <div className="flex items-center justify-between">
            <legend className="text-xs font-medium uppercase tracking-[0.14em]">
              Size
              {selectedSize && (
                <span className="ml-2 normal-case tracking-normal text-muted-foreground">
                  {selectedSize}
                </span>
              )}
            </legend>
            <button
              type="button"
              onClick={() => setShowSizeGuide(true)}
              className="flex items-center gap-1.5 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <Ruler className="size-3.5" />
              Size guide
            </button>
          </div>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-2">
            {product.variants.map((variant) => {
              const isSelected = selectedSize === variant.size;
              const isAvailable = variant.stock > 0;

              return (
                <button
                  type="button"
                  key={variant.sku}
                  onClick={() => handleSelectSize(variant.size)}
                  className={cn(
                    "h-11 rounded-sm border text-sm transition-colors",
                    isSelected
                      ? "border-foreground bg-foreground text-background"
                      : isAvailable
                        ? "border-border hover:border-foreground"
                        : "border-border text-muted-foreground line-through decoration-1 hover:border-foreground/60",
                  )}
                  aria-label={`Size ${variant.size}${!isAvailable ? ", out of stock, select to be notified" : ""}`}
                  aria-pressed={isSelected}
                >
                  {variant.size}
                </button>
              );
            })}
          </div>

          <p className="min-h-5 text-xs" aria-live="polite">
            {!selectedVariant ? (
              product.variants.length > 1 && (
                <span className="text-muted-foreground">Select a size to continue.</span>
              )
            ) : selectedVariant.stock === 0 ? (
              <span className="text-destructive">Out of stock in this size.</span>
            ) : selectedVariant.stock <= 5 ? (
              <span className="text-warning">Only {selectedVariant.stock} left in this size.</span>
            ) : (
              <span className="text-muted-foreground">In stock, ready to ship.</span>
            )}
          </p>
        </fieldset>
      )}

      <div className="flex gap-3">
        {selectedVariant && selectedVariant.stock > 0 && (
          <div className="flex h-12 items-center rounded-sm border" role="group" aria-label="Quantity">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="flex size-11 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
              disabled={quantity >= maxQuantity}
              aria-label="Increase quantity"
              className="flex size-11 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        )}

        {isOutOfStock && selectedVariant ? (
          <Button
            size="lg"
            variant="outline"
            onClick={handleJoinWaitlist}
            disabled={isJoiningWaitlist || waitlistSubscribed}
            className="flex-1"
          >
            {waitlistSubscribed ? (
              <>
                <CheckCircle /> You&apos;ll be notified
              </>
            ) : isJoiningWaitlist ? (
              <>
                <Loader2 className="animate-spin" /> Adding…
              </>
            ) : (
              <>
                <Bell /> Notify me when available
              </>
            )}
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            className="flex-1"
          >
            {isAddingToCart ? (
              <>
                <Loader2 className="animate-spin" /> Adding…
              </>
            ) : justAdded ? (
              <>
                <Check /> Added to bag
              </>
            ) : (
              <>
                <ShoppingBag /> Add to bag
              </>
            )}
          </Button>
        )}
      </div>

      <div className="flex items-center gap-6 text-xs">
        <button
          type="button"
          onClick={handleAddToWishlist}
          disabled={isAddingToWishlist}
          className="flex items-center gap-2 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
        >
          {isAddingToWishlist ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Heart className="size-3.5" />
          )}
          Save to wishlist
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            <Share2 className="size-3.5" />
            Share
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={handleCopyLink}>
              <Copy />
              Copy link
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Size Guide Dialog */}
      <Dialog open={showSizeGuide} onOpenChange={setShowSizeGuide}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-normal">Size guide</DialogTitle>
            <DialogDescription>Measurements are approximate.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Size</th>
                  <th className="text-left py-2 font-medium">Bust (in)</th>
                  <th className="text-left py-2 font-medium">Waist (in)</th>
                  <th className="text-left py-2 font-medium">Hips (in)</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                {[
                  ["XS", "32-33", "24-25", "34-35"],
                  ["S", "34-35", "26-27", "36-37"],
                  ["M", "36-37", "28-29", "38-39"],
                  ["L", "38-40", "30-32", "40-42"],
                  ["XL", "41-43", "33-35", "43-45"],
                  ["XXL", "44-46", "36-38", "46-48"],
                ].map(([size, bust, waist, hips], i) => (
                  <tr key={size} className={i < 5 ? "border-b" : ""}>
                    <td className="py-2 font-medium text-foreground">{size}</td>
                    <td className="py-2">{bust}</td>
                    <td className="py-2">{waist}</td>
                    <td className="py-2">{hips}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
