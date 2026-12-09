import { NotFoundMessage } from "@/components/shared/not-found-message";

export default function ProductNotFound() {
  return (
    <NotFoundMessage
      title="This piece is no longer here."
      description="It may have sold out for the season or been retired from the collection."
      href="/shop"
      cta="Continue shopping"
    />
  );
}
