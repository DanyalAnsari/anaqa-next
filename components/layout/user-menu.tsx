"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Heart, Package, LayoutDashboard } from "lucide-react";
import { SignOutButton } from "@/components/layout/sign-out-button";

interface UserMenuProps {
  user: {
    name: string;
    email: string;
    role?: string | null;
  };
  isAdmin: boolean;
}

const userMenuItems = [
  {
    href: "/account",
    icon: User,
    label: "My Account",
  },
  {
    href: "/account/orders",
    icon: Package,
    label: "My Orders",
  },
  {
    href: "/account/wishlist",
    icon: Heart,
    label: "Wishlist",
  },
];

export function UserMenu({ user, isAdmin }: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Account menu">
          <User className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col gap-0.5">
            <span className="truncate">{user.name}</span>
            <span className="text-xs font-normal text-muted-foreground truncate">
              {user.email}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {userMenuItems.map((i) => (
          <DropdownMenuItem asChild>
            <Link href={i.href} className="cursor-pointer">
              <i.icon className="mr-2 h-4 w-4" />
              {i.label}
            </Link>
          </DropdownMenuItem>
        ))}
        {isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/admin" className="cursor-pointer">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Admin Dashboard
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <SignOutButton variant="dropdown" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
