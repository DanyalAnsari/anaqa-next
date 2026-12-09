"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Camera, Upload, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { cn, getInitials } from "@/lib/utils";
import { AVATAR_MIME_TYPES } from "@/constants";
import { avatarFileSchema } from "../_lib/validations";
import { User } from "@/lib/auth";

interface AvatarUploadProps {
  user: User;
}

export function AvatarUpload({ user }: AvatarUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [preview, setPreview] = useState<{ url: string; file: File } | null>(
    null,
  );
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const initials = getInitials(user.name || user.email);
  const hasAvatar = !!user.image;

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
    const parsedFile = avatarFileSchema.safeParse(file);
    if (!parsedFile.success) {
      const message =
        parsedFile.error.issues[0]?.message ?? "Invalid file selected";
      toast.error("Invalid File", {
        description: message,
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Avatar with Upload Button */}
          <div className="relative size-32">
            <Avatar className="size-32">
              <AvatarImage
                src={user.image ?? undefined}
                alt={user.name || "User"}
              />
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 rounded-full shadow-md"
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Camera />
              )}
              <span className="sr-only">Upload profile picture</span>
            </Button>
          </div>

          {/* Avatar Info */}
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-semibold text-lg">{user.name || "User"}</h3>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground">
              Accepts JPG, PNG, WebP, or GIF up to 5MB
            </p>
          </div>
        </div>

        {/* Danger Delete Button */}
        {hasAvatar && (
          <Button
            type="button"
            variant="outline"
            className="text-destructive hover:border-destructive hover:bg-destructive hover:text-white"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
            disabled={isPending}
          >
            <Trash2 />
            Remove Avatar
          </Button>
        )}
      </div>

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
              "flex flex-col items-center gap-4 rounded-lg border-2 border-dashed py-6 transition-colors",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border bg-card",
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <Avatar className="size-32 border shadow-lg">
              {preview?.url && (
                <AvatarImage src={preview.url} alt="Avatar preview" />
              )}
              <AvatarFallback className="text-3xl">{initials}</AvatarFallback>
            </Avatar>

            {preview?.file && (
              <div className="space-y-1 text-center">
                <p className="max-w-xs truncate text-sm font-medium">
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

          <DialogFooter>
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
                  <Loader2 className="animate-spin" />
                  Uploading…
                </>
              ) : (
                <>
                  <Upload />
                  Upload
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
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
                  <Loader2 className="animate-spin" />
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
