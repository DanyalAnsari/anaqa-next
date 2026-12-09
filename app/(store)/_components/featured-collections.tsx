import { CollectionCard } from "@/components/shared/collection-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { cn } from "@/lib/utils";
import { getFeaturedCollections } from "../_lib/queries";

export async function FeaturedCollections() {
  const collections = await getFeaturedCollections(3);
  if (collections.length === 0) return null;

  const [lead, ...rest] = collections;

  return (
    <section className="editorial-spacing">
      <div className="container-wide">
        <SectionHeading
          eyebrow="Collections"
          title="Curated capsules"
          link={{ href: "/collections", label: "All collections" }}
        />

        <GsapReveal
          stagger={0.12}
          className={cn(
            "grid gap-4 md:gap-6",
            rest.length > 0 && "lg:grid-cols-12",
          )}
        >
          <CollectionCard
            collection={lead}
            index={0}
            variant="overlay"
            className={cn(rest.length > 0 && "lg:col-span-7 lg:aspect-auto")}
          />
          {rest.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:col-span-5 lg:grid-cols-1">
              {rest.map((item, i) => (
                <CollectionCard
                  key={item.id}
                  collection={item}
                  index={i + 1}
                  variant="overlay"
                  className="lg:aspect-[5/4]"
                />
              ))}
            </div>
          )}
        </GsapReveal>
      </div>
    </section>
  );
}
