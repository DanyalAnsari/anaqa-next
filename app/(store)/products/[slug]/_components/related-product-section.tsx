import { ProductCard } from "@/components/shared/product-card";
import { notFound } from "next/navigation";
import { getRelatedProducts } from "../_lib/queries";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { ProductDetailDTO } from "../_lib/dto";

type ProductPromise = Promise<ProductDetailDTO | null>;

export default async function RelatedProductSection({
  productPromise,
}: {
  productPromise: ProductPromise;
}) {
  const prod = await productPromise;

  if (!prod) return notFound();

  const relatedProducts = await getRelatedProducts(prod.id, prod.categoryId, 4);

  if (!relatedProducts.length) return null;

  return (
    <section className="editorial-spacing border-t">
      <div className="container-wide">
        <SectionHeading eyebrow="Complete the look" title="You may also like" />
        <GsapReveal
          stagger={0.08}
          className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4"
        >
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </GsapReveal>
      </div>
    </section>
  );
}
