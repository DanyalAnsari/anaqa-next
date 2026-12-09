import { Suspense } from "react";
import { getProductBySlug } from "./_lib/queries";
import ProductMainSection from "./_components/product-main-section";
import ProductReviewsSection from "./_components/product-review-section";
import RelatedProductSection from "./_components/related-product-section";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;

  const productPromise = getProductBySlug(slug);

  return (
    <>
      <ProductMainSection productPromise={productPromise} />

      <Suspense fallback={null}>
        <ProductReviewsSection productPromise={productPromise} />
      </Suspense>

      <Suspense fallback={null}>
        <RelatedProductSection productPromise={productPromise} />
      </Suspense>
    </>
  );
}
