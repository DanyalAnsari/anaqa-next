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
import { Separator } from "../ui/separator";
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
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[240px] sm:w-[300px]">
        <SheetHeader>
          <SheetTitle className="text-left text-2xl font-medium tracking-tight">
            {BRAND}
          </SheetTitle>
        </SheetHeader>
        <Separator />
        <nav className="mt-8 flex flex-col space-y-1 pl-4">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "text-lg font-medium py-2 transition-colors",
                activeLink(item.href)
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.name}
            </Link>
          ))}

          <div className="h-px bg-border my-4" />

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
  <Link href={href} className="text-lg font-medium link py-2" onClick={action}>
    {label}
  </Link>
);
