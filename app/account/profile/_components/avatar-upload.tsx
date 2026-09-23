"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Camera, Upload, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { uploadAvatar, deleteAvatar } from "../_lib/actions";
import { cn } from "@/lib/utils";
import { AVATAR_MAX_SIZE, AVATAR_MIME_TYPES } from "@/constants";

interface AvatarUploadProps {
  hasAvatar: boolean;
  initials: string;
}

export function AvatarUpload({ hasAvatar, initials }: AvatarUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [preview, setPreview] = useState<{ url: string; file: File } | null>(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (preview?.url) {
        URL.revokeObjectURL(preview.url);
      }
    };
  }, [preview]);

  const cleanupPreview = () => {
    if (preview?.url) {
      URL.revokeObjectURL(preview.url);
    }
    setPreview(null);
  };

  const processFile = (file: File) => {
    if (!AVATAR_MIME_TYPES.includes(file.type)) {
      toast.error("Invalid file type", {
        description: "Please upload a JPEG, PNG, WebP, or GIF image.",
      });
      return;
    }
    if (file.size > AVATAR_MAX_SIZE) {
      toast.error("File too large", {
        description: "Please upload an image smaller than 5MB.",
      });
      return;
    }
    cleanupPreview();
    setPreview({ url: URL.createObjectURL(file), file });
    setShowPreviewDialog(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) processFile(file);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleUpload = () => {
    if (!preview?.file) return;

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("file", preview.file);

        const result = await uploadAvatar(formData);

        if (result.success) {
          toast.success("Avatar updated", {
            description: "Your profile picture has been updated successfully.",
          });
          setShowPreviewDialog(false);
          cleanupPreview();
        } else {
          toast.error("Upload failed", { description: result.error });
        }
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      try {
        const result = await deleteAvatar();

        if (result.success) {
          toast.success("Avatar removed", {
            description: "Your profile picture has been removed.",
          });
          setShowDeleteDialog(false);
        } else {
          toast.error("Delete failed", { description: result.error });
        }
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  };

  const handlePreviewOpenChange = (open: boolean) => {
    if (!open && !isPending) {
      setShowPreviewDialog(false);
      cleanupPreview();
    }
  };

  const handleDeleteOpenChange = (open: boolean) => {
    if (!open && !isPending) {
      setShowDeleteDialog(false);
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={AVATAR_MIME_TYPES.join(",")}
        onChange={handleFileChange}
        className="hidden"
        aria-label="Select avatar image"
      />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            variant="secondary"
            className={cn(
              "absolute bottom-0 right-0 h-9 w-9 rounded-full",
              "shadow-lg border border-border/50",
              "bg-background hover:bg-accent",
              "transition-all duration-200",
              "hover:scale-110 active:scale-95",
            )}
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
            <span className="sr-only">Change avatar</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload photo
          </DropdownMenuItem>
          {hasAvatar && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setShowDeleteDialog(true)}
                className="text-destructive focus:text-destructive cursor-pointer"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Remove photo
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Upload Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={handlePreviewOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Profile Picture</DialogTitle>
            <DialogDescription>
              Preview your new avatar before uploading.
            </DialogDescription>
          </DialogHeader>

          <div
            className={cn(
              "flex flex-col items-center gap-4 py-6 rounded-lg border-2 border-dashed transition-colors",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border/50 bg-background/50",
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-linear-to-tr from-primary to-primary/30 rounded-full blur opacity-25" />
              <Avatar className="relative h-36 w-36 border-2 border-border shadow-xl">
                {preview?.url && (
                  <AvatarImage src={preview.url} alt="Avatar preview" />
                )}
                <AvatarFallback className="text-4xl bg-muted">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>

            {preview?.file && (
              <div className="text-center space-y-1">
                <p className="text-sm font-medium truncate max-w-50">
                  {preview.file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(preview.file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              Drop a new image here to replace
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => handlePreviewOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleUpload} disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading…
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={showDeleteDialog}
        onOpenChange={handleDeleteOpenChange}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Profile Picture</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove your profile picture? Your
              initials will be shown instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              onClick={() => handleDeleteOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Removing…
                </>
              ) : (
                "Remove"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
