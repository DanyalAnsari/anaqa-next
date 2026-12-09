import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** "display" for storefront heroes, "default" for app pages (account/admin). */
  size?: "default" | "display";
  className?: string;
}

export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
  size = "default",
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-end sm:justify-between",
        size === "display" && "pb-10 md:pb-14",
        className,
      )}
    >
      <div className="min-w-0 space-y-3">
        {eyebrow && <p className="overline">{eyebrow}</p>}
        <h1
          className={cn(
            size === "display" ? "display-lg" : "text-3xl md:text-4xl",
          )}
        >
          {title}
        </h1>
        {description && (
          <p
            className={cn(
              "max-w-2xl text-muted-foreground",
              size === "display" ? "text-base md:text-lg" : "text-sm",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
