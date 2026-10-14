import { ProductCard } from "@/components/shared/product-card";
import { notFound } from "next/navigation";
import { getRelatedProducts } from "../_lib/queries";
import { GsapReveal } from "@/components/ui/gsap-reveal";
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
    <section className="py-12 md:py-16 bg-secondary/30">
      <div className="container-wide">
        <h2 className="text-2xl font-medium mb-8 font-serif">You May Also Like</h2>
        <GsapReveal
          stagger={0.08}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </GsapReveal>
      </div>
    </section>
  );
}
