import { NotFoundMessage } from "@/components/shared/not-found-message";

export default function CollectionNotFound() {
  return (
    <NotFoundMessage
      title="This collection has closed."
      description="The capsule you're looking for doesn't exist or is no longer available."
      href="/collections"
      cta="View collections"
    />
  );
}
