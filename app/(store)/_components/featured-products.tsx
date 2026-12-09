import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { ProductCard } from "@/components/shared/product-card";
import { Button } from "@/components/ui/button";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { getFeaturedProducts } from "../_lib/queries";

export async function FeaturedProducts() {
  const featuredProducts = await getFeaturedProducts(8);

  return (
    <section className="editorial-spacing surface-2">
      <div className="container-wide">
        <div className="grid items-end gap-6 md:grid-cols-[1fr_auto] md:mb-16 mb-12">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-10 bg-brand" />
              <span className="overline">Bestsellers</span>
            </div>
            <h2 className="text-[clamp(1.8rem,4vw,3.2rem)] leading-[1.1] tracking-tight font-medium font-serif">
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
          <GsapReveal
            stagger={0.08}
            className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-5 md:gap-y-10 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12 xl:grid-cols-4"
          >
            {featuredProducts.map((item, index) => (
              <ProductCard
                key={item.id}
                product={item}
                priority={index < 4}
              />
            ))}
          </GsapReveal>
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
            className="h-13 rounded-full px-14 text-[11px] tracking-widest uppercase group border-border/60 hover:border-foreground/40 hover:bg-background/80 shadow-xs transition-all"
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
