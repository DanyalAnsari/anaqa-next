import { requireUserSession } from "@/lib/auth/server";
import { eq, asc, inArray } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { Bell, ShoppingBag } from "lucide-react";
import { db } from "@/database";
import { product, productVariant, waitlist } from "@/database/schemas";
import { getProductsPrimaryImages } from "@/database/data/products";
import {
  WaitlistItemCard,
  type WaitlistItemData,
} from "./_components/waitlist-item-card";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Waitlist | Anaqa",
  description: "Get notified when out-of-stock items return.",
};

export default async function WaitlistPage() {
  const session = await requireUserSession("/auth/sign-in");

  const items = await db
    .select({
      id: waitlist.id,
      email: waitlist.email,
      productId: waitlist.productId,
      variantSize: waitlist.variantSize,
      notified: waitlist.notified,
      notifiedAt: waitlist.notifiedAt,
      createdAt: waitlist.createdAt,
      productName: product.name,
      productSlug: product.slug,
      productPrice: product.price,
      productIsActive: product.isActive,
    })
    .from(waitlist)
    .innerJoin(product, eq(waitlist.productId, product.id))
    .where(eq(waitlist.userId, session.user.id))
    .orderBy(asc(waitlist.createdAt));

  const productIds = items.map((item) => item.productId);

  // Fetch current stock for variants the user is waiting on and product images
  const [variantStocks, primaryImages] = await Promise.all([
    productIds.length > 0
      ? db
          .select({
            productId: productVariant.productId,
            size: productVariant.size,
            stock: productVariant.stock,
          })
          .from(productVariant)
          .where(inArray(productVariant.productId, productIds))
      : Promise.resolve([]),
    productIds.length > 0
      ? getProductsPrimaryImages(productIds)
      : Promise.resolve([]),
  ]);

  const stockMap = new Map(
    variantStocks.map((v) => [`${v.productId}-${v.size}`, v.stock]),
  );

  const imageMap = new Map(
    primaryImages.map((img) => [img.productId, img.filePath]),
  );

  const waitlistItems: WaitlistItemData[] = items.map((item) => {
    const currentStock =
      stockMap.get(`${item.productId}-${item.variantSize}`) ?? 0;

    return {
      ...item,
      productPrice: Number(item.productPrice),
      imageUrl: imageMap.get(item.productId) ?? null,
      imageAlt: item.productName,
      currentStock,
      isBackInStock: currentStock > 0,
    };
  });

  const activeWaitlists = waitlistItems.filter((i) => !i.notified);
  const notifiedWaitlists = waitlistItems.filter((i) => i.notified);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Waitlist</h1>
        <p className="text-muted-foreground mt-1">
          Get notified when your favorite out-of-stock items become available.
        </p>
      </div>

      {waitlistItems.length === 0 ? (
        <Empty>
          <EmptyMedia variant="icon">
            <Bell className="h-6 w-6" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No Waitlist Items</EmptyTitle>
            <EmptyDescription>
              When you join a waitlist for an out-of-stock product, it will appear
              here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild className="gap-2">
              <Link href="/shop">
                <ShoppingBag className="h-4 w-4" />
                Browse Products
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="space-y-8">
          {/* Active Waitlists */}
          {activeWaitlists.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-medium">Waiting</h2>
                  <Badge variant="secondary" className="text-xs">
                    {activeWaitlists.length}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                {activeWaitlists.map((item) => (
                  <WaitlistItemCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          )}

          {/* Notified Waitlists */}
          {notifiedWaitlists.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-medium text-muted-foreground">
                  Notified
                </h2>
                <Badge
                  variant="outline"
                  className="text-xs text-muted-foreground"
                >
                  {notifiedWaitlists.length}
                </Badge>
              </div>

              <div className="space-y-3">
                {notifiedWaitlists.map((item) => (
                  <WaitlistItemCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

