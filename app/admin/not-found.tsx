import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function AdminNotFound() {
  return (
    <div className="flex min-h-96 items-center justify-center">
      <Empty className="border border-dashed">
        <EmptyMedia variant="icon">
          <FileQuestion className="size-5" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>Not found</EmptyTitle>
          <EmptyDescription>
            The requested admin resource does not exist.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link href="/admin">Dashboard</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
