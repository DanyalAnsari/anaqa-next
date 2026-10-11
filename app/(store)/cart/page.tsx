import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CartClient } from "./_components/cart-client";
import { ProductCard } from "@/components/shared/product-card";
import { getCartData, getRecommendedProducts } from "@/database/data/cart";
import { getServerSession } from "@/lib/actions";

import { ShinyText } from "@/components/ui/shiny-text";

export default async function CartPage() {
  const [session, recommended] = await Promise.all([
    getServerSession(),
    getRecommendedProducts(),
  ]);
  const { items } = await getCartData(session?.user?.id);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header */}
      <div className="border-b bg-secondary/20 py-8">
        <div className="container-wide">
          <nav className="mb-3 flex items-center space-x-2 text-xs tracking-wider uppercase text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground">Shopping Cart</span>
          </nav>
          <h1
            className="text-2xl md:text-3xl font-normal tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Shopping <ShinyText text="Cart" shineColor="rgba(212, 175, 55, 0.95)" />
            {itemCount && itemCount > 0 ? (
              <span className="text-base font-normal text-muted-foreground ml-3 font-sans">
                ({itemCount} {itemCount === 1 ? "item" : "items"})
              </span>
            ) : null}
          </h1>
        </div>
      </div>

      {/* Cart Content */}
      <section className="py-8 md:py-12">
        <div className="container-wide">
          <CartClient isAuthenticated={!!session?.user} />
        </div>
      </section>

      {/* Recommended */}
      {items.length > 0 && recommended.length > 0 && (
        <section className="py-12 border-t bg-secondary/10">
          <div className="container-wide">
            <h2
              className="text-2xl font-normal mb-8 tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              You Might Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {recommended.map((p: Parameters<typeof ProductCard>[0]["product"]) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
