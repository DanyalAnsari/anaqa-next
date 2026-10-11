"use client";

import { useRef, useTransition } from "react";
import Image from "next/image";
import { UploadCloud, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadProductImage } from "../_lib/actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface VariantImageUploaderProps {
  value?: string; // Comma-separated paths
  onChange: (value: string) => void;
  className?: string;
}

export function VariantImageUploader({
  value = "",
  onChange,
  className,
}: VariantImageUploaderProps) {
  const [isUploading, startUpload] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const images = value
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    startUpload(async () => {
      const newUrls: string[] = [];

      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);

        const result = await uploadProductImage(formData);
        if (result.success && result.data?.url) {
          newUrls.push(result.data.url);
        } else {
          const errorMsg = !result.success ? result.error : `Failed to upload ${file.name}`;
          toast.error(errorMsg);
        }
      }

      if (newUrls.length > 0) {
        const updated = [...images, ...newUrls].join(", ");
        onChange(updated);
        toast.success(`Uploaded and optimized ${newUrls.length} image(s) as WebP`);
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    });
  };

  const removeImage = (indexToRemove: number) => {
    const updated = images.filter((_, idx) => idx !== indexToRemove).join(", ");
    onChange(updated);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      <div className="flex flex-wrap items-center gap-3">
        {images.map((url, idx) => (
          <div
            key={url + idx}
            className="group relative h-20 w-20 overflow-hidden rounded-md border bg-secondary shrink-0 shadow-xs"
          >
            <Image
              src={url}
              alt={`Variant image ${idx + 1}`}
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
            {idx === 0 && (
              <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1 text-[9px] font-medium text-white">
                Main
              </span>
            )}
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-white opacity-0 transition-opacity group-hover:opacity-100"
              aria-label="Remove image"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="h-20 w-24 flex-col gap-1 border-dashed"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">Optimizing...</span>
            </>
          ) : (
            <>
              <UploadCloud className="h-5 w-5 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">Upload Image</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
