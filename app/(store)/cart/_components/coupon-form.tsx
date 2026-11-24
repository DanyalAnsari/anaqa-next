"use client";

import { useState, useTransition } from "react";
import { Tag, Loader2, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  useCartDiscount,
  useCartStore,
} from "@/components/providers/cart-store-provider";

interface CouponFormProps {
  variant?: "cart" | "drawer" | "compact";
  className?: string;
  asSection?: boolean;
}

export function CouponForm({
  variant = "cart",
  className = "",
  asSection = false,
}: CouponFormProps) {
  void variant;
  const [code, setCode] = useState("");
  const [isPending, startTransition] = useTransition();

  const couponCode = useCartStore((s) => s.couponCode);
  const isApplied = useCartDiscount() > 0;
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  const handleApply = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      toast.error("Please enter a coupon code");
      return;
    }

    startTransition(async () => {
      const result = await applyCoupon(cleanCode);
      if (result.success) {
        toast.success(`Coupon "${cleanCode}" applied!`);
        setCode("");
      } else {
        toast.error(result.error ?? "Failed to apply coupon");
      }
    });
  };

  const handleRemove = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    startTransition(async () => {
      const result = await removeCoupon();
      if (result.success) {
        toast.success("Coupon removed");
      } else {
        toast.error(result.error ?? "Failed to remove coupon");
      }
    });
  };

  if (couponCode) {
    return (
      <div className={`rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-center justify-between text-sm ${className}`}>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-emerald-600/40 text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 font-mono tracking-wider font-semibold">
            <Tag className="size-3 text-emerald-600 dark:text-emerald-400" />
            {couponCode}
          </Badge>
          {isApplied ? (
            <span className="text-xs text-emerald-700 dark:text-emerald-300 font-medium inline-flex items-center gap-1">
              <Check className="size-3" />
              Applied
            </span>
          ) : (
            <span className="text-xs text-destructive font-medium">
              Not valid for this cart
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={handleRemove}
          className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
          aria-label="Remove coupon"
        >
          {isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <X className="size-3.5" />
          )}
          <span className="ml-1 sr-only sm:not-sr-only">Remove</span>
        </Button>
      </div>
    );
  }

  const inputGroup = (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        <Input
          type="text"
          placeholder="Promo code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.stopPropagation();
              handleApply();
            }
          }}
          disabled={isPending}
          className="pl-9 h-10 font-mono text-xs uppercase tracking-wider rounded-xl bg-background"
          autoCapitalize="characters"
        />
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={handleApply}
        disabled={isPending || !code.trim()}
        className="h-10 px-4 rounded-xl shrink-0 font-medium text-xs"
      >
        {isPending && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
        Apply
      </Button>
    </div>
  );

  if (asSection) {
    return <div className={`space-y-2 ${className}`}>{inputGroup}</div>;
  }

  return (
    <form onSubmit={handleApply} className={`space-y-2 ${className}`}>
      {inputGroup}
    </form>
  );
}
