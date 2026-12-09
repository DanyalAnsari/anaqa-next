import { NotFoundMessage } from "@/components/shared/not-found-message";

export default function OrderNotFound() {
  return (
    <NotFoundMessage
      title="We couldn't find this order."
      description="Check the link, or find it in your order history."
      href="/account/orders"
      cta="View my orders"
    />
  );
}
