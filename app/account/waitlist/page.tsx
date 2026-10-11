import { Metadata } from "next";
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
import { requireUserSession } from "@/lib/auth/server";
import { getUserWaitlist } from "./_lib/queries";
import { WaitlistItemCard } from "./_components/waitlist-item-card";

export const metadata: Metadata = {
  title: "My Waitlist | Anaqa",
  description: "Get notified when out-of-stock items return.",
};

import { ShinyText } from "@/components/ui/shiny-text";

export default async function WaitlistPage() {
  const session = await requireUserSession("/auth/sign-in");
  const waitlistItems = await getUserWaitlist(session.user.id);

  const activeWaitlists = waitlistItems.filter((i) => !i.notified);
  const notifiedWaitlists = waitlistItems.filter((i) => i.notified);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="border-b pb-6">
        <h1
          className="text-2xl md:text-3xl font-normal tracking-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          My <ShinyText text="Waitlist" shineColor="rgba(212, 175, 55, 0.95)" />
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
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
