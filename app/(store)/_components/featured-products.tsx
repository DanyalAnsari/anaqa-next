import { ProductCard } from "@/components/shared/product-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { getFeaturedProducts } from "../_lib/queries";

export async function FeaturedProducts() {
  const products = await getFeaturedProducts(8);
  if (products.length === 0) return null;

  return (
    <section className="editorial-spacing">
      <div className="container-wide">
        <SectionHeading
          eyebrow="Bestsellers"
          title="Most loved pieces"
          link={{ href: "/shop", label: "Shop all" }}
        />
        <GsapReveal
          stagger={0.06}
          className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14 lg:grid-cols-4"
        >
          {products.map((item, index) => (
            <ProductCard key={item.id} product={item} priority={index < 4} />
          ))}
        </GsapReveal>
      </div>
    </section>
  );
}
