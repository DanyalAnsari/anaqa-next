import { Skeleton } from "@/components/ui/skeleton";

export function AdminHeaderSkeleton() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 gap-4 bg-background">
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded" />
        <Skeleton className="h-6 w-px" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    </header>
  );
}
