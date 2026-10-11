import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowRight } from "lucide-react";
import { CollectionCard } from "@/components/shared/collection-card";
import { Button } from "@/components/ui/button";
import { db } from "@/database";
import { collection } from "@/database/schemas";

export async function FeaturedCollections() {
  const featuredCollections = await db.query.collection.findMany({
    columns: {
      id: true,
      name: true,
      slug: true,
      description: true,
      imageFilePath: true,
    },
    where: eq(collection.isActive, true),
    orderBy: [desc(collection.isFeatured), desc(collection.createdAt)],
    limit: 3,
  });

  return (
    <section className="py-12 md:py-16 lg:py-20">
      <div className="container-wide">
        <div className="grid items-end gap-6 md:grid-cols-[1fr_auto] md:mb-12 mb-8">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="hairline-gold" />
              <span className="overline">Curated For You</span>
            </div>
            <h2 className="text-[clamp(1.8rem,4vw,3.2rem)] leading-[1.1] tracking-tight font-medium font-serif">
              Shop by Collection
            </h2>
          </div>
          <Link
            href="/collections"
            className="group hidden items-center gap-2 border-b border-foreground/15 pb-1.5 text-[11px] tracking-widest uppercase text-muted-foreground transition-all duration-300 hover:border-foreground/50 hover:text-foreground md:inline-flex"
          >
            All Collections{" "}
            <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {featuredCollections.length >= 3 ? (
          <div className="grid gap-3 md:gap-4 lg:grid-cols-[1.3fr_1fr] lg:h-[560px]">
            <div className="animate-fade-up h-full">
              <CollectionCard
                collection={featuredCollections[0]}
                variant="overlay"
                className="h-full min-h-[360px] lg:min-h-0 aspect-auto"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-3 md:gap-4 h-full">
              {featuredCollections.slice(1, 3).map((item) => (
                <div key={item.id} className="animate-fade-up h-full">
                  <CollectionCard
                    collection={item}
                    variant="overlay"
                    className="h-full min-h-[220px] lg:min-h-0 aspect-auto"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : featuredCollections.length === 2 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 lg:h-[480px]">
            {featuredCollections.map((item) => (
              <div key={item.id} className="animate-fade-up h-full">
                <CollectionCard
                  collection={item}
                  variant="overlay"
                  className="h-full min-h-[340px] lg:min-h-0 aspect-auto"
                />
              </div>
            ))}
          </div>
        ) : featuredCollections.length === 1 ? (
          <div className="animate-fade-up lg:h-[460px]">
            <CollectionCard
              collection={featuredCollections[0]}
              variant="overlay"
              className="h-full min-h-[340px] lg:min-h-0 aspect-auto"
            />
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center border border-border/40 surface-2">
            <p className="text-sm text-muted-foreground">No collections yet.</p>
          </div>
        )}

        <div className="mt-8 md:hidden">
          <Button
            variant="outline"
            className="h-12 w-full rounded-full text-[11px] tracking-widest uppercase shadow-xs"
            asChild
          >
            <Link href="/collections">
              All Collections <ArrowRight className="ml-2 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
