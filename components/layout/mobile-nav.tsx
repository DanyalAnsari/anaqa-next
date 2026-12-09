"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { User } from "@/lib/auth-client";
import type { UserDTO } from "@/lib/auth/dto";
import { BRAND } from "@/constants";

interface MobileNavProps {
  navigation: { name: string; href: string }[];
  user: UserDTO | User | null | undefined;
  isAdmin: boolean;
}

export function MobileNav({ navigation, user, isAdmin }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const activeLink = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild className="md:hidden">
        <Button variant="ghost" size="icon" aria-label="Open menu">
          <Menu className="size-5" strokeWidth={1.5} />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[85vw] max-w-sm gap-0 p-0">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle className="text-left font-serif text-3xl font-normal">
            {BRAND}
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col px-6 py-6" aria-label="Main">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "border-b py-4 font-serif text-2xl transition-colors",
                activeLink(item.href)
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.name}
            </Link>
          ))}

          <div className="h-8" />

          {user ? (
            <>
              <UserLink
                href="/account"
                action={() => setOpen(false)}
                label="My Account"
              />

              {isAdmin && (
                <UserLink
                  href="/admin"
                  action={() => setOpen(false)}
                  label="Admin Dashboard"
                />
              )}
              <SignOutButton
                variant="mobile"
                onSuccess={() => setOpen(false)}
              />
            </>
          ) : (
            <>
              {[
                { href: "/auth/sign-in", label: "Sign In" },
                { href: "/auth/sign-up", label: "Create Account" },
              ].map((i) => (
                <UserLink
                  key={i.href}
                  href={i.href}
                  action={() => setOpen(false)}
                  label={i.label}
                />
              ))}
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

const UserLink = ({
  href,
  label,
  action,
}: {
  href: string;
  label: string;
  action: () => void;
}) => (
  <Link href={href} className="py-2.5 text-sm uppercase tracking-[0.14em] link" onClick={action}>
    {label}
  </Link>
);
