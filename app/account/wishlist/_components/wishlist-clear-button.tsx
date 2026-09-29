"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { clearWishlist } from "../_lib/actions";

interface WishlistClearButtonProps {
  itemCount: number;
}

export function WishlistClearButton({ itemCount }: WishlistClearButtonProps) {
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [isClearing, startClearTransition] = useTransition();

  const handleClearAll = () => {
    startClearTransition(async () => {
      const result = await clearWishlist();
      if (result.success) {
        toast.success("Wishlist cleared");
        setShowClearDialog(false);
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowClearDialog(true)}
        className="text-muted-foreground hover:text-destructive gap-2"
      >
        <Trash2 className="h-4 w-4" />
        Clear All
      </Button>

      <AlertDialog
        open={showClearDialog}
        onOpenChange={(open) => {
          if (!open && !isClearing) setShowClearDialog(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear Wishlist</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove all {itemCount} items from your
              wishlist? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowClearDialog(false)}
              disabled={isClearing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleClearAll}
              disabled={isClearing}
            >
              {isClearing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Clearing…
                </>
              ) : (
                "Clear All"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
