import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { AccountNav } from "./account-nav";
import { SignOutButton } from "@/components/layout/sign-out-button";
import {
  FloatingSidebar,
  FloatingSidebarHeader,
  FloatingSidebarContent,
  FloatingSidebarFooter,
} from "@/components/ui/floating-sidebar";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import { requireUserSession } from "@/lib/auth/server";
import { toUserDTO } from "@/lib/auth/dto";

export async function AccountSidebar() {
  const session = await requireUserSession("/auth/sign-in");
  const user = toUserDTO(session.user);

  return (
    <FloatingSidebar>
      <FloatingSidebarHeader>
        {/* User info */}
        <div className="flex items-center space-x-3">
          <Avatar className="size-11">
            <AvatarImage
              src={user?.image ?? undefined}
              alt={user?.name ?? "User"}
            />
            <AvatarFallback className="bg-secondary font-serif text-lg text-foreground">
              {user?.name ? user.name[0].toUpperCase() : "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-lg leading-tight">
              {user?.name || "User"}
            </p>
            <p className="text-xs mt-1.5 text-muted-foreground truncate">
              {user?.email}
            </p>
            {user?.emailVerified && (
              <Badge variant="outline" className="mt-2">
                <CheckCircle className="h-3 w-3" />
                Verified
              </Badge>
            )}
          </div>
        </div>
      </FloatingSidebarHeader>

      <Separator className="mb-4" />

      <FloatingSidebarContent>
        <AccountNav />
      </FloatingSidebarContent>

      <Separator className="mt-4" />

      <FloatingSidebarFooter>
        <SignOutButton />
      </FloatingSidebarFooter>
    </FloatingSidebar>
  );
}

export default AccountSidebar;
