import { NotFoundMessage } from "@/components/shared/not-found-message";

export default function NotFound() {
  return (
    <NotFoundMessage
      title="This page has wandered off."
      description="The page you were looking for doesn't exist or has been moved."
      href="/"
      cta="Return home"
    />
  );
}
