import { getProductReviews } from "../_lib/queries";
import { ProductReviews } from "./product-reviews";
import type { ProductDetailDTO } from "../_lib/dto";

type ProductPromise = Promise<ProductDetailDTO | null>;

export default async function ProductReviewsSection({
  productPromise,
}: {
  productPromise: ProductPromise;
}) {
  const prod = await productPromise;

  if (!prod) return null;

  const { reviews, totalReviews, averageRating } = await getProductReviews(prod.id);

  return (
    <section id="reviews" className="scroll-mt-32 border-t">
      <div className="container-wide editorial-spacing">
        <div>
          <ProductReviews
            productId={prod.id}
            reviews={reviews.map((r) => ({
              ...r,
              createdAt: r.createdAtIso,
            }))}
            totalReviews={totalReviews}
            averageRating={averageRating}
          />
        </div>
      </div>
    </section>
  );
}
