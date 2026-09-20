"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";

interface FloatingSidebarProps {
  children: React.ReactNode;
  className?: string;
  mobileTitle?: string;
}

interface FloatingSidebarContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const FloatingSidebarContext = React.createContext<
  FloatingSidebarContextValue | undefined
>(undefined);

export function useFloatingSidebar() {
  const context = React.useContext(FloatingSidebarContext);
  if (!context) {
    return {
      isOpen: false,
      setIsOpen: () => {},
    };
  }
  return context;
}

export function FloatingSidebarProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <FloatingSidebarContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </FloatingSidebarContext.Provider>
  );
}

export function FloatingSidebar({
  children,
  className,
  mobileTitle = "Account Navigation",
}: FloatingSidebarProps) {
  const { isOpen, setIsOpen } = useFloatingSidebar();

  return (
    <>
      {/* Mobile Drawer Trigger Bar */}
      <div className="md:hidden mb-6">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between bg-background border-border shadow-sm h-11 px-4"
            >
              <span className="flex items-center gap-2 font-medium text-sm">
                <Menu className="h-4 w-4 text-muted-foreground" />
                {mobileTitle}
              </span>
              <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded font-mono">
                Menu
              </span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader className="p-4 border-b border-border">
              <SheetTitle className="text-left font-semibold text-base">
                {mobileTitle}
              </SheetTitle>
            </SheetHeader>
            <ScrollArea className="h-[calc(100vh-5rem)] py-4 px-4">
              {children}
            </ScrollArea>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside
        className={cn(
          "hidden md:block sticky top-24 h-fit max-h-[calc(100vh-8rem)]",
          "rounded-xl border border-border bg-background/80 backdrop-blur-sm",
          "shadow-sm overflow-hidden",
          className,
        )}
      >
        <ScrollArea className="h-full max-h-[calc(100vh-8rem)]">
          <div className="p-4">{children}</div>
        </ScrollArea>
      </aside>
    </>
  );
}

export function FloatingSidebarHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("pb-4", className)}>{children}</div>;
}

export function FloatingSidebarContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("space-y-1", className)}>{children}</div>;
}

export function FloatingSidebarFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("pt-4", className)}>{children}</div>;
}
