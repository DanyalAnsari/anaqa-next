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
    <nav
      aria-label="Account shortcuts"
      className="grid grid-cols-1 border-l border-t sm:grid-cols-2 lg:grid-cols-3"
    >
      {quickLinks.map((link) => {
        const Icon = link.icon;
        return (
          <Link
            key={link.name}
            href={link.href}
            className="group flex items-start gap-4 border-b border-r p-5 transition-colors hover:bg-surface-2"
          >
            <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
            <div className="min-w-0 flex-1">
              <h3 className="flex items-center justify-between gap-2 font-sans text-sm font-medium">
                {link.name}
                <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
              </h3>
              <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                {link.description}
              </p>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
