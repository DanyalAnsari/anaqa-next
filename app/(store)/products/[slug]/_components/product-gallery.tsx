"use client";

import { useState, useRef, useMemo } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, ZoomIn, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Image from "next/image";
import type { VariantImage } from "@/types/product";

export interface VariantWithImages {
  id: string;
  size: string;
  stock?: number;
  sku?: string;
  isPrimary?: boolean;
  variantImages?: VariantImage[];
}

export interface GalleryImage {
  id: string;
  filePath: string;
  altText: string | null;
  position?: number;
}

interface ProductGalleryProps {
  variants?: VariantWithImages[];
  initialVariantId?: string;
  images?: GalleryImage[];
  productTitle: string;
}

export function ProductGallery({
  variants = [],
  initialVariantId,
  images = [],
  productTitle,
}: ProductGalleryProps) {
  const baseVariant = useMemo(
    () => variants.find((v) => v.isPrimary) ?? variants[0],
    [variants],
  );

  const [activeVariantId, setActiveVariantId] = useState<string>(
    initialVariantId ?? baseVariant?.id ?? "",
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);

  const activeVariant = useMemo(
    () => variants.find((v) => v.id === activeVariantId) ?? baseVariant,
    [variants, activeVariantId, baseVariant],
  );

  // Compute displayed images for current variant (or fallback to base variant / images prop)
  const displayedImages: GalleryImage[] = useMemo(() => {
    const activeImages = activeVariant?.variantImages ?? [];
    if (activeImages.length > 0) {
      const sorted = [...activeImages].sort(
        (a, b) => (b.primary ? 1 : 0) - (a.primary ? 1 : 0),
      );
      return sorted.map((img, idx) => ({
        id: `${activeVariant?.id ?? "var"}-${idx}`,
        filePath: img.image_path,
        altText: `${productTitle} - ${activeVariant?.size ?? "Default"}`,
        position: idx,
      }));
    }

    // Fallback to base variant images if active variant has none
    const baseImages = baseVariant?.variantImages ?? [];
    if (baseImages.length > 0) {
      const sorted = [...baseImages].sort(
        (a, b) => (b.primary ? 1 : 0) - (a.primary ? 1 : 0),
      );
      return sorted.map((img, idx) => ({
        id: `base-${idx}`,
        filePath: img.image_path,
        altText: `${productTitle} - Base`,
        position: idx,
      }));
    }

    return images;
  }, [activeVariant, baseVariant, images, productTitle]);

  const selectedImage = displayedImages[selectedIndex];

  const handlePrevious = () => {
    setSelectedIndex((prev) =>
      prev === 0 ? displayedImages.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    setSelectedIndex((prev) =>
      prev === displayedImages.length - 1 ? 0 : prev + 1,
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") handlePrevious();
    else if (e.key === "ArrowRight") handleNext();
  };

  const isFallingBack =
    activeVariant &&
    (activeVariant.variantImages?.length ?? 0) === 0 &&
    (baseVariant?.variantImages?.length ?? 0) > 0 &&
    activeVariant.id !== baseVariant?.id;

  return (
    <div className="space-y-4">
      {/* Variant Selector Tabs in Gallery */}
      {variants.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="shrink-0 font-medium text-foreground/80">
            Variant Gallery:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide py-1">
            {variants.map((v) => {
              const isSelected = v.id === activeVariant?.id;
              const hasOwnImages = (v.variantImages?.length ?? 0) > 0;

              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setActiveVariantId(v.id);
                    setSelectedIndex(0);
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-full border text-xs transition-all shrink-0 flex items-center gap-1.5",
                    isSelected
                      ? "bg-foreground text-background border-foreground font-medium shadow-xs"
                      : "border-border/70 hover:border-foreground/50 bg-background text-foreground",
                  )}
                >
                  <span>{v.size}</span>
                  {v.isPrimary && (
                    <span
                      className={cn(
                        "text-[9px] px-1 rounded uppercase tracking-wider font-semibold",
                        isSelected
                          ? "bg-background/20 text-background"
                          : "bg-secondary text-muted-foreground",
                      )}
                    >
                      Default
                    </span>
                  )}
                  {hasOwnImages && !v.isPrimary && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Fallback Notice */}
      {isFallingBack && (
        <div className="text-xs text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-md flex items-center justify-between">
          <span>
            Viewing default product photos (no custom photos for size{" "}
            {activeVariant.size})
          </span>
        </div>
      )}

      {displayedImages.length === 0 ? (
        <div className="aspect-[3/4] bg-secondary rounded-2xl flex items-center justify-center">
          <Package className="h-16 w-16 text-muted-foreground/20" />
        </div>
      ) : (
        <>
          {/* Main Image */}
          <div
            className="relative aspect-[3/4] bg-secondary rounded-2xl overflow-hidden group shadow-xs"
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="region"
            aria-label="Product image gallery"
          >
            <Dialog>
              <DialogTrigger asChild>
                <div
                  ref={imageRef}
                  className="relative w-full h-full cursor-zoom-in"
                  onMouseEnter={() => setIsZoomed(true)}
                  onMouseLeave={() => setIsZoomed(false)}
                >
                  {selectedImage && (
                    <Image
                      src={selectedImage.filePath}
                      alt={
                        selectedImage.altText ||
                        `${productTitle} - Image ${selectedIndex + 1}`
                      }
                      width={800}
                      height={1066}
                      priority={selectedIndex === 0}
                      className={cn(
                        "w-full h-full object-cover transition-transform duration-300",
                        isZoomed && "scale-110",
                      )}
                    />
                  )}

                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-background/80 backdrop-blur-sm rounded-full p-2">
                      <ZoomIn className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-4xl p-0 bg-transparent border-none">
                <DialogTitle className="sr-only">{productTitle}</DialogTitle>
                {selectedImage && (
                  <Image
                    src={selectedImage.filePath}
                    alt={selectedImage.altText || productTitle}
                    width={1200}
                    height={1600}
                    className="w-full h-auto rounded-2xl"
                  />
                )}
              </DialogContent>
            </Dialog>

            {/* Navigation */}
            {displayedImages.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity h-10 w-10 rounded-full shadow-lg"
                  onClick={handlePrevious}
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity h-10 w-10 rounded-full shadow-lg"
                  onClick={handleNext}
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  {selectedIndex + 1} / {displayedImages.length}
                </div>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {displayedImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {displayedImages.map((image, index) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedIndex(index)}
                  className={cn(
                    "relative shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all",
                    selectedIndex === index
                      ? "border-foreground"
                      : "border-transparent hover:border-foreground/50",
                  )}
                  aria-label={`View image ${index + 1}`}
                  aria-current={selectedIndex === index ? "true" : undefined}
                >
                  <Image
                    src={image.filePath}
                    alt={`Thumbnail ${index + 1}`}
                    width={80}
                    height={80}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
