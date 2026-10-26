import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { User, Search } from "lucide-react";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";
import { BRAND } from "@/constants";
import { CartButton } from "./cart-button";
import { getCurrentUser } from "@/lib/auth/dal";
import { isAdmin as checkIsAdmin } from "@/lib/auth/roles";

const navigation = [
  { name: "Shop", href: "/shop" },
  { name: "Collections", href: "/collections" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export async function StoreHeader() {
  const user = await getCurrentUser();
  const isAdmin = checkIsAdmin(user?.role);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="container-wide">
        {/* Announcement Bar */}
        <div className="hidden md:flex items-center justify-center py-2 text-xs text-muted-foreground border-b border-border/40">
          Free shipping on orders over 200 SAR • Easy 30-day returns
        </div>

        {/* Main Header */}
        <div className="flex h-16 items-center justify-between">
          {/* Mobile Menu */}
          <MobileNav navigation={navigation} user={user} isAdmin={isAdmin} />

          {/* Logo */}
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-medium tracking-tight">{BRAND}</span>
          </Link>

          {/* Desktop Navigation */}
          <DesktopNav navigation={navigation} />

          {/* Actions */}
          <div className="flex items-center space-x-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Search" asChild>
                  <Link href="/search">
                    <Search className="h-5 w-5" />
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Search</TooltipContent>
            </Tooltip>

            <ThemeToggle />

            {/* User Menu */}
            {user ? (
              <UserMenu user={user} isAdmin={isAdmin} />
            ) : (
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider h-8 px-3 rounded-full hover:bg-secondary/80 hover:text-gold transition-colors"
              >
                <Link href="/auth/sign-in">
                  <User className="h-3.5 w-3.5" />
                  Sign In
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

function DesktopNav({
  navigation,
}: {
  navigation: { name: string; href: string }[];
}) {
  return (
    <nav className="hidden md:flex items-center space-x-8">
      {navigation.map((item) => (
        <Link
          key={item.name}
          href={item.href}
          className="link font-medium relative py-2"
        >
          {item.name}
        </Link>
      ))}
    </nav>
  );
}
