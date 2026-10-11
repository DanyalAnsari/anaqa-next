import { requireUserSession } from "@/lib/auth/server";
import { getUserWishlist } from "./_lib/queries";
import { WishlistClearButton } from "./_components/wishlist-clear-button";
import { WishlistProductCard } from "./_components/wishlist-product-card";
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingBag } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Wishlist | Anaqa",
  description: "View products you've saved for later.",
};

import { ShinyText } from "@/components/ui/shiny-text";

export default async function WishlistPage() {
  const session = await requireUserSession("/auth/sign-in");
  const items = await getUserWishlist(session.user.id);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="border-b pb-6">
        <h1
          className="text-2xl md:text-3xl font-normal tracking-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          My <ShinyText text="Wishlist" shineColor="rgba(212, 175, 55, 0.95)" />
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Items you&apos;ve saved for later.
        </p>
      </div>

      {items.length === 0 ? (
        <Empty>
          <EmptyMedia variant="icon">
            <Heart className="h-6 w-6" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>Your wishlist is empty</EmptyTitle>
            <EmptyDescription>
              Save items you love to your wishlist to easily find them later.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild className="gap-2">
              <Link href="/shop">
                <ShoppingBag className="h-4 w-4" />
                Continue Shopping
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {items.length} {items.length === 1 ? "item" : "items"} saved
            </p>
            <WishlistClearButton itemCount={items.length} />
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-5 md:gap-y-10 lg:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
            {items.map((item) => (
              <WishlistProductCard key={item.productId} item={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
