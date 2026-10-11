"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Pencil,
  Trash2,
  Loader2,
  MapPin,
  Phone,
  Home,
  Building2,
  Briefcase,
  CheckCircle,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { deleteAddress, setDefaultAddress } from "../_lib/actions";
import type { Address } from "@/database/schemas";

interface AddressCardProps {
  address: Address;
}

const labelIcons: Record<string, React.ElementType> = {
  home: Home,
  office: Building2,
  work: Briefcase,
};

export function AddressCard({ address: addr }: AddressCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, startDeleteTransition] = useTransition();
  const [isSettingDefault, startSetDefaultTransition] = useTransition();

  const LabelIcon = labelIcons[addr.label.toLowerCase()] ?? MapPin;
  const isBusy = isDeleting || isSettingDefault;

  const handleDelete = () => {
    startDeleteTransition(async () => {
      const result = await deleteAddress(addr.id);
      if (result.success) {
        toast.success("Address deleted");
        setShowDeleteDialog(false);
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleSetDefault = () => {
    startSetDefaultTransition(async () => {
      const result = await setDefaultAddress(addr.id);
      if (result.success) {
        toast.success("Default address updated");
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <>
      <Card
        className={cn(
          "relative group transition-all duration-200 rounded-2xl shadow-xs",
          "border-border/50 bg-background/50 backdrop-blur-sm",
          "hover:border-primary/30 hover:shadow-sm",
          addr.isDefault && "border-primary/40 ring-1 ring-primary/10",
        )}
      >
        <CardContent className="p-5">
          {/* Top Row — Label + Badge + Actions */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  addr.isDefault
                    ? "bg-primary/15 text-primary"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                <LabelIcon className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm capitalize">
                    {addr.label}
                  </h3>
                  {addr.isDefault && (
                    <Badge
                      variant="secondary"
                      className="text-xs gap-1 bg-primary/10 text-primary border-primary/20"
                    >
                      <CheckCircle className="h-3 w-3" />
                      Default
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {addr.fullName}
                </p>
              </div>
            </div>

            {/* Action Buttons with Tooltips */}
            <div className="flex items-center gap-1">
              {!addr.isDefault && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors rounded-full"
                      onClick={handleSetDefault}
                      disabled={isBusy}
                      aria-label="Set as default address"
                    >
                      {isSettingDefault ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      <span className="sr-only">Set as default address</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Set as default</TooltipContent>
                </Tooltip>
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground transition-colors rounded-full"
                    disabled={isBusy}
                    asChild
                  >
                    <Link
                      href={`/account/addresses/${addr.id}`}
                      aria-label="Edit address"
                    >
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Edit address</span>
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit address</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors rounded-full"
                    onClick={() => setShowDeleteDialog(true)}
                    disabled={isBusy}
                    aria-label="Delete address"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    <span className="sr-only">Delete address</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete address</TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Address Details */}
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2 text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <div>
                <p>{addr.street}</p>
                <p>
                  {addr.city}, {addr.state} {addr.postalCode}
                </p>
                <p>{addr.country}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <p>{addr.phone}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog
        open={showDeleteDialog}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setShowDeleteDialog(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Address</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the{" "}
              <span className="font-medium text-foreground capitalize">
                &ldquo;{addr.label}&rdquo;
              </span>{" "}
              address for{" "}
              <span className="font-medium text-foreground">
                {addr.fullName}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="rounded-full"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
