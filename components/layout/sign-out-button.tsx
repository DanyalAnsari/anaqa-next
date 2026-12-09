"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useCartStore } from "@/components/providers/cart-store-provider";

interface SignOutButtonProps {
  variant?: "dropdown" | "mobile" | "button";
  onSuccess?: () => void;
}

export function SignOutButton({
  variant = "button",
  onSuccess,
}: SignOutButtonProps) {
  const router = useRouter();
  const setItems = useCartStore((s) => s.setItems);
  const setCouponCode = useCartStore((s) => s.setCouponCode);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            setItems([]);
            setCouponCode(null);
            if (typeof window !== "undefined") {
              window.localStorage.removeItem("anaqa_cart");
            }
            toast.success("Signed out successfully");
            onSuccess?.();
            router.push("/");
            router.refresh();
          },
          onError: (ctx) => {
            toast.error(ctx.error.message ?? "Signing out failed");
          },
        },
      });
    } catch {
      toast.error("Signing out failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (variant === "dropdown") {
    return (
      <DropdownMenuItem
        onClick={handleSignOut}
        disabled={isLoading}
        className="cursor-pointer text-destructive focus:text-destructive"
      >
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <LogOut className="mr-2 h-4 w-4" />
        )}
        {isLoading ? "Signing out…" : "Sign out"}
      </DropdownMenuItem>
    );
  }

  if (variant === "mobile") {
    return (
      <button
        onClick={handleSignOut}
        disabled={isLoading}
        className="py-2.5 text-left text-sm uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
      >
        {isLoading ? "Signing out…" : "Sign out"}
      </button>
    );
  }

  return (
    <Button
      variant="ghost"
      onClick={handleSignOut}
      disabled={isLoading}
      className="h-10 w-full justify-start rounded-none border-l-2 border-transparent pl-4 font-normal text-muted-foreground hover:bg-transparent hover:text-destructive"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 mr-3 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4 mr-3" />
      )}
      {isLoading ? "Signing out…" : "Sign out"}
    </Button>
  );
}
