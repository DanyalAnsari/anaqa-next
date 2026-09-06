import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import { GoBackButton } from "@/components/shared/go-back-button";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="container-narrow text-center">
        <h1 className="text-8xl font-medium mb-4">404</h1>
        <h2 className="text-2xl font-medium mb-4">Page Not Found</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <GoBackButton />
          <Button asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Home Page
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
