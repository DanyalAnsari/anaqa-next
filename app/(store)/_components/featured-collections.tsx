import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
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
    where: and(eq(collection.isActive, true), eq(collection.isFeatured, true)),
    orderBy: desc(collection.createdAt),
    limit: 3,
  });

  return (
    <section className="editorial-spacing">
      <div className="container-wide">
        <div className="grid items-end gap-6 md:grid-cols-[1fr_auto] md:mb-16 mb-12">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="hairline-gold" />
              <span className="overline">Curated For You</span>
            </div>
            <h2
              className="text-[clamp(1.8rem,4vw,3.2rem)] leading-[1.1] tracking-tight font-medium"
              style={{ fontFamily: "var(--font-serif)" }}
            >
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

        {featuredCollections.length ? (
          <div className="grid gap-3 md:gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className="animate-fade-up">
              <CollectionCard
                collection={featuredCollections[0]}
                variant="overlay"
                className="h-120 lg:h-165"
              />
            </div>
            <div className="grid grid-rows-2 gap-3 md:gap-4">
              {featuredCollections.slice(1).map((item, index) => (
                <div
                  key={item.id}
                  className="animate-fade-up"
                  style={{ animationDelay: `${(index + 1) * 120}ms` }}
                >
                  <CollectionCard
                    collection={item}
                    variant="overlay"
                    className="h-57.5 lg:h-full"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center border border-border/40 surface-2">
            <p className="text-sm text-muted-foreground">No collections yet.</p>
          </div>
        )}

        <div className="mt-8 md:hidden">
          <Button
            variant="outline"
            className="h-12 w-full rounded-none text-[11px] tracking-widest uppercase"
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
