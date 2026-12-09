import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NotFoundMessageProps {
  title: string;
  description: string;
  href: string;
  cta: string;
  code?: string;
}

export function NotFoundMessage({
  title,
  description,
  href,
  cta,
  code = "404",
}: NotFoundMessageProps) {
  return (
    <div className="container-wide flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="eyebrow">Error {code}</p>
      <h1 className="display-lg mt-5 max-w-2xl">{title}</h1>
      <p className="mt-5 max-w-md text-muted-foreground">{description}</p>
      <Button asChild variant="outline" size="lg" className="mt-10">
        <Link href={href}>
          {cta}
          <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
