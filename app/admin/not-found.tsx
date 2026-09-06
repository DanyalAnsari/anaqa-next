import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center gap-5 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Not found</h1>
        <p className="text-muted-foreground">
          The requested admin resource does not exist.
        </p>
      </div>
      <Button asChild>
        <Link href="/admin">Dashboard</Link>
      </Button>
    </div>
  );
}
