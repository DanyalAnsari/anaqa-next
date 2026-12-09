import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Search, User } from "lucide-react";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";
import { DesktopNav } from "./desktop-nav";
import { BRAND } from "@/constants";
import { CartButton } from "./cart-button";
import { getCurrentUser } from "@/lib/auth/dal";
import { isAdmin as checkIsAdmin } from "@/lib/auth/roles";

export const storeNavigation = [
  { name: "Shop", href: "/shop" },
  { name: "Collections", href: "/collections" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export async function StoreHeader() {
  const user = await getCurrentUser();
  const isAdmin = checkIsAdmin(user?.role);

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="bg-foreground py-2 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-background">
        Complimentary shipping over 200 SAR
        <span className="hidden sm:inline">
          <span className="mx-3 opacity-40" aria-hidden>
        /
        </span>
        30-day returns
          </span>
      </div>

      <div className="glass border-b">
        <div className="container-wide grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-[4.5rem]">
          <div className="flex items-center">
            <MobileNav navigation={storeNavigation} user={user} isAdmin={isAdmin} />
            <DesktopNav navigation={storeNavigation} />
          </div>

          <Link
            href="/"
            className="font-serif text-[1.7rem] leading-none tracking-[-0.02em] md:text-[2rem]"
          >
            {BRAND}
          </Link>

          <div className="flex items-center justify-end gap-0.5">
            <Button variant="ghost" size="icon" aria-label="Search" asChild>
              <Link href="/search">
                <Search className="size-[18px]" strokeWidth={1.5} />
              </Link>
            </Button>

            <ThemeToggle className="hidden sm:inline-flex" />

            {user ? (
              <UserMenu user={user} isAdmin={isAdmin} />
            ) : (
              <Button variant="ghost" size="icon" aria-label="Sign in" asChild>
                <Link href="/auth/sign-in">
                  <User className="size-[18px]" strokeWidth={1.5} />
                </Link>
              </Button>
            )}

            <CartButton />
          </div>
        </div>
      </div>
    </header>
  );
}
