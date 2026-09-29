import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, Package, ShoppingBag } from "lucide-react";
import { WaitlistRemoveButton } from "./waitlist-remove-button";
import { cn } from "@/lib/utils";
import type { WaitlistItemDTO } from "../_lib/dto";

export type WaitlistItemData = WaitlistItemDTO;

export function WaitlistItemCard({ item }: { item: WaitlistItemDTO }) {
  return (
    <Card
      className={cn(
        "transition-all duration-200",
        "border-border/50 bg-background/50 backdrop-blur-sm",
        "hover:border-primary/30 hover:shadow-sm",
        item.notified && "opacity-60",
      )}
    >
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Image */}
          <Link href={`/products/${item.productSlug}`} className="shrink-0">
            <div className="w-16 h-20 bg-secondary/30 rounded-lg overflow-hidden">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  width={64}
                  height={80}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-6 w-6 text-muted-foreground/20" />
                </div>
              )}
            </div>
          </Link>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="font-semibold text-sm hover:text-primary transition-colors line-clamp-1"
                >
                  {item.productName}
                </Link>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    Size: {item.variantSize}
                  </Badge>
                  {item.isBackInStock ? (
                    <Badge className="text-xs gap-1 bg-green-500/10 text-green-600 border-green-500/20">
                      <CheckCircle className="h-3 w-3" />
                      Back in Stock
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs gap-1">
                      <Clock className="h-3 w-3" />
                      Waiting
                    </Badge>
                  )}
                </div>
              </div>

              <WaitlistRemoveButton waitlistId={item.id} />
            </div>

            <div className="flex items-center justify-between mt-3">
              <p className="text-xs text-muted-foreground">
                {item.notified
                  ? `Notified ${item.notifiedAt ? new Date(item.notifiedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""}`
                  : `Joined ${new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`}
              </p>

              {item.isBackInStock && (
                <Button asChild size="sm" className="gap-1.5 h-8">
                  <Link href={`/products/${item.productSlug}`}>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Shop Now
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
