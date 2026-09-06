import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { ArrowRight, Package } from "lucide-react";
import { ProductCard } from "@/components/shared/product-card";
import { Button } from "@/components/ui/button";
import { db } from "@/database";
import { product } from "@/database/schemas";
import { getProductsPrimaryImages } from "@/database/data/products";

export async function FeaturedProducts() {
  const featuredProducts = await db.query.product.findMany({
    columns: {
      id: true,
      name: true,
      slug: true,
      price: true,
      comparePrice: true,
      averageRating: true,
      reviewCount: true,
      totalStock: true,
    },
    where: and(eq(product.isActive, true), eq(product.isFeatured, true)),
    orderBy: desc(product.soldCount),
    limit: 8,
  });

  const productIds = featuredProducts.map((p) => p.id);
  const primaryImages = await getProductsPrimaryImages(productIds);
  const imageMap = new Map(
    primaryImages.map((img) => [img.productId, img.filePath]),
  );

  return (
    <section className="editorial-spacing surface-2">
      <div className="container-wide">
        <div className="grid items-end gap-6 md:grid-cols-[1fr_auto] md:mb-16 mb-12">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="hairline-gold" />
              <span className="overline">Bestsellers</span>
            </div>
            <h2
              className="text-[clamp(1.8rem,4vw,3.2rem)] leading-[1.1] tracking-tight font-medium"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Most Loved Pieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="group hidden items-center gap-2 border-b border-foreground/15 pb-1.5 text-[11px] tracking-widest uppercase text-muted-foreground transition-all duration-300 hover:border-foreground/50 hover:text-foreground md:inline-flex"
          >
            Shop All{" "}
            <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {featuredProducts.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-5 md:gap-y-10 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12 xl:grid-cols-4">
            {featuredProducts.map((item, index) => (
              <div
                key={item.id}
                className="animate-fade-up"
                style={{ animationDelay: `${Math.min(index * 60, 360)}ms` }}
              >
                <ProductCard
                  product={{
                    ...item,
                    price: Number(item.price),
                    comparePrice: item.comparePrice
                      ? Number(item.comparePrice)
                      : null,
                    averageRating: Number(item.averageRating),
                    image: {
                      filePath: imageMap.get(item.id) ?? "",
                      altText: item.name,
                    },
                  }}
                  priority={index < 4}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-border/40 bg-background py-24 text-center">
            <Package className="mx-auto mb-4 h-10 w-10 text-muted-foreground/20" />
            <p className="text-sm text-muted-foreground">
              New arrivals coming soon.
            </p>
          </div>
        )}

        <div className="mt-16 text-center">
          <Button
            variant="outline"
            size="lg"
            className="h-13 rounded-none px-14 text-[11px] tracking-widest uppercase group"
            asChild
          >
            <Link href="/shop">
              View All Products{" "}
              <ArrowRight className="ml-2.5 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
