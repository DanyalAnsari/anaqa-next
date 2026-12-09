import Link from "next/link";
import Image from "next/image";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { getStoreCategories } from "../_lib/queries";

export async function CategoryGrid() {
  const categories = (await getStoreCategories()).slice(0, 4);

  return (
    <section className="editorial-spacing">
      <div className="container-wide">
        <div className="mb-10 md:mb-14">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-10 bg-brand" />
            <span className="overline">Browse</span>
          </div>
          <h2 className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] tracking-tight font-medium font-serif">
            Shop by Category
          </h2>
        </div>
        <GsapReveal
          stagger={0.06}
          className="-mx-6 flex gap-3 overflow-x-auto px-6 pb-4 scrollbar-hide md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:px-0 md:pb-0"
        >
          {categories.map((item, index) => (
            <Link
              key={item.id}
              href={`/shop?category=${item.slug}`}
              className="group relative aspect-3/4 w-[65vw] shrink-0 overflow-hidden rounded-2xl bg-secondary sm:w-[42vw] md:w-auto shadow-xs hover:shadow-md transition-shadow"
            >
              {item.imageFilePath ? (
                <Image
                  src={item.imageFilePath}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 65vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-linear-to-br from-muted via-secondary/80 to-accent/30 transition-transform duration-700 ease-luxury group-hover:scale-105" />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/15" />
              <div className="absolute inset-0 flex flex-col justify-end p-5 md:p-6">
                <h3 className="translate-y-1 text-lg font-medium tracking-[-0.015em] text-white transition-transform duration-400 ease-reveal group-hover:translate-y-0 md:text-xl font-serif">
                  {item.name}
                </h3>
                <div className="mt-2.5 flex translate-y-1 items-center gap-2 opacity-0 transition-all duration-400 delay-75 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="h-px w-5 bg-brand" />
                  <span className="text-[11px] tracking-[0.22em] text-white/70 uppercase font-medium">
                    Explore
                  </span>
                </div>
              </div>
              <span className="absolute top-4 right-4 text-[11px] text-white/20 transition-colors duration-300 group-hover:text-white/40 italic font-serif">
                0{index + 1}
              </span>
            </Link>
          ))}
        </GsapReveal>
      </div>
    </section>
  );
}
