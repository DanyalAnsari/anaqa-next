import Link from "next/link";
import Image from "next/image";
import { SectionHeading } from "@/components/shared/section-heading";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { getStoreCategories } from "../_lib/queries";

export async function CategoryGrid() {
  const categories = (await getStoreCategories()).slice(0, 4);
  if (categories.length === 0) return null;

  return (
    <section className="editorial-spacing border-t">
      <div className="container-wide">
        <SectionHeading eyebrow="Browse" title="Shop by category" />
        <GsapReveal
          stagger={0.06}
          className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 scrollbar-hide sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:px-0"
        >
          {categories.map((item, index) => (
            <Link
              key={item.id}
              href={`/shop?category=${item.slug}`}
              className="group w-[68vw] shrink-0 snap-start sm:w-[40vw] md:w-auto"
            >
              <div className="relative aspect-3/4 overflow-hidden bg-muted">
                {item.imageFilePath && (
                  <Image
                    src={item.imageFilePath}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 25vw, 68vw"
                    className="object-cover transition-transform duration-[1200ms] ease-reveal group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="mt-4 flex items-baseline justify-between border-t pt-3">
                <h3 className="font-serif text-xl">{item.name}</h3>
                <span className="font-serif text-sm italic text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            </Link>
          ))}
        </GsapReveal>
      </div>
    </section>
  );
}
