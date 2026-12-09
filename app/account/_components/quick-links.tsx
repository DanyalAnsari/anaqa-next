import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Heart,
  MapPin,
  ShoppingBag,
  Star,
  User,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const quickLinks = [
  {
    name: "Profile Settings",
    description: "Update your personal information",
    href: "/account/profile",
    icon: User,
  },
  {
    name: "My Addresses",
    description: "Manage shipping addresses",
    href: "/account/addresses",
    icon: MapPin,
  },
  {
    name: "Order History",
    description: "View past orders and track current ones",
    href: "/account/orders",
    icon: ShoppingBag,
  },
  {
    name: "Wishlist",
    description: "Products you've saved for later",
    href: "/account/wishlist",
    icon: Heart,
  },
  {
    name: "My Reviews",
    description: "View and manage your product reviews",
    href: "/account/reviews",
    icon: Star,
  },
  {
    name: "My Waitlist",
    description: "Items you're waiting to come back in stock",
    href: "/account/waitlist",
    icon: Bell,
  },
];

export function QuickLinks() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {quickLinks.map((link) => {
        const Icon = link.icon;
        return (
          <Link key={link.name} href={link.href} className="block group">
            <SpotlightCard
              spotlightColor="rgba(212, 175, 55, 0.15)"
              className="h-full border-border/50 bg-background/50 backdrop-blur-sm p-4 hover:border-brand/40 transition-colors rounded-2xl shadow-xs"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm flex items-center gap-2 group-hover:text-brand transition-colors">
                    {link.name}
                    <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-brand" />
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                    {link.description}
                  </p>
                </div>
              </div>
            </SpotlightCard>
          </Link>
        );
      })}
    </div>
  );
}
