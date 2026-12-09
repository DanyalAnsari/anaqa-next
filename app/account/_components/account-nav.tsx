"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  MapPin,
  ShoppingBag,
  Bell,
  Heart,
  Star,
  LayoutDashboard,
} from "lucide-react";
import { useFloatingSidebar } from "@/components/ui/floating-sidebar";

export const accountNavigation = [
  { name: "Overview", href: "/account", icon: LayoutDashboard },
  { name: "Profile", href: "/account/profile", icon: User },
  { name: "Addresses", href: "/account/addresses", icon: MapPin },
  { name: "Orders", href: "/account/orders", icon: ShoppingBag },
  { name: "Wishlist", href: "/account/wishlist", icon: Heart },
  { name: "Reviews", href: "/account/reviews", icon: Star },
  { name: "Waitlist", href: "/account/waitlist", icon: Bell },
];

export function AccountNav() {
  const pathname = usePathname();
  const { setIsOpen } = useFloatingSidebar();

  return (
    <nav
      className="flex flex-col"
      role="navigation"
      aria-label="Account navigation"
    >
      {accountNavigation.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href !== "/account" && pathname.startsWith(item.href));
        const isOverview = item.href === "/account" && pathname === "/account";
        const active = isActive || isOverview;

        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => setIsOpen(false)}
            className={cn(
              "flex h-10 items-center border-l-2 pl-4 text-sm transition-colors",
              active
                ? "border-foreground font-medium text-primary"
                : "border-transparent text-muted-foreground hover:border-foreground/30 hover:text-foreground",
            )}
          >
            <Icon className="mr-3 size-4" strokeWidth={1.5} />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
