"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function DangerZone() {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    if (confirmText !== "DELETE") return;

    setIsDeleting(true);
    try {
      await authClient.deleteUser({
        callbackURL: "/auth/sign-in",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Account deleted", {
              description: "Your account has been deleted successfully.",
            });
            setOpen(false);
            router.push("/auth/sign-in");
            router.refresh();
          },
          onError: async (ctx) => {
            if (ctx.error.code === "SESSION_EXPIRED") {
              toast.error(
                ctx.error.message ||
                  "Please sign in again to delete your account.",
              );
              setOpen(false);
              setIsDeleting(false);
              await authClient.signOut().catch(() => undefined);
              router.push("/auth/sign-in?callbackUrl=/account/profile");
              router.refresh();
              return;
            }
            toast.error(ctx.error.message || "Failed to delete account");
            setIsDeleting(false);
          },
        },
      });
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-sm border border-destructive/20 bg-destructive/5">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10">
          <AlertTriangle className="size-5 text-destructive" />
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-sm">Delete Account</p>
          <p className="text-sm text-muted-foreground">
            Permanently delete your account and personal data. This action
            cannot be undone.
          </p>
        </div>
      </div>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" size="sm" className="shrink-0 gap-2">
            <Trash2 />
            Delete Account
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-destructive" />
              Delete Account
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="text-sm text-muted-foreground space-y-3">
                <p>
                  This action <strong>cannot be undone</strong>. This will
                  permanently delete your account and remove all your data from
                  our servers, including:
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Your profile and settings</li>
                  <li>Saved addresses and payment methods</li>
                  <li>Reviews, cart, and wishlist items</li>
                </ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="confirm" className="text-sm">
              Type <span className="font-mono font-semibold">DELETE</span> to
              confirm
            </Label>
            <Input
              id="confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="font-mono"
            />
          </div>

          <AlertDialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false);
                setConfirmText("");
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting || confirmText !== "DELETE"}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete Account"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
