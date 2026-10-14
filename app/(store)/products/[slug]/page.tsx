import { Suspense } from "react";
import { getProductBySlug } from "./_lib/queries";
import ProductMainSection from "./_components/product-main-section";
import ProductReviewsSection from "./_components/product-review-section";
import RelatedProductSection from "./_components/related-product-section";
import { GsapReveal } from "@/components/ui/gsap-reveal";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;

  const productPromise = getProductBySlug(slug);

  return (
    <GsapReveal direction="fade" duration={0.6} className="animate-in fade-in duration-500">
      <ProductMainSection productPromise={productPromise} />

      <Suspense fallback={null}>
        <ProductReviewsSection productPromise={productPromise} />
      </Suspense>

      <Suspense fallback={null}>
        <RelatedProductSection productPromise={productPromise} />
      </Suspense>
    </GsapReveal>
  );
}
