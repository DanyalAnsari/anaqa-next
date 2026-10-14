import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/shared/product-card";
import Image from "next/image";
import ShinyText from "@/components/ui/shiny-text";

import { getCollectionDetail } from "./_lib/queries";
import { GsapReveal } from "@/components/ui/gsap-reveal";

interface CollectionDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CollectionDetailPage({
  params,
}: CollectionDetailPageProps) {
  const { slug } = await params;

  const coll = await getCollectionDetail(slug);
  if (!coll) {
    notFound();
  }

  const serialized = coll.products;

  return (
    <div className="animate-in fade-in duration-500">
      {/* Hero */}
      <section className="relative">
        {coll.imageFilePath && (
          <div className="absolute inset-0">
            <Image
              src={coll.imageFilePath}
              alt={coll.name}
              width={1920}
              height={600}
              priority
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />

        <div className="relative container-wide py-16 md:py-24">
          <nav className="mb-6 flex items-center space-x-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link
              href="/collections"
              className="hover:text-foreground transition-colors"
            >
              Collections
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">{coll.name}</span>
          </nav>

          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-medium mb-4 font-serif">
              <ShinyText
                text={coll.name}
                className="font-serif font-medium"
                shineColor="rgba(212, 175, 55, 0.95)"
                speed={3}
              />
            </h1>
            {coll.description && (
              <p className="text-lg text-muted-foreground">
                {coll.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="editorial-spacing">
        <div className="container-wide">
          <div className="mb-8">
            <p className="text-muted-foreground">
              {serialized.length}{" "}
              {serialized.length === 1 ? "product" : "products"}
            </p>
          </div>

          {serialized.length === 0 ? (
            <div className="text-center py-16">
              <h3 className="text-lg font-medium mb-2">
                No products in this collection yet
              </h3>
              <p className="text-muted-foreground">
                Check back soon for new additions.
              </p>
            </div>
          ) : (
            <GsapReveal
              stagger={0.07}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {serialized.map((p, idx) => (
                <ProductCard key={p.id} product={p} priority={idx < 4} />
              ))}
            </GsapReveal>
          )}
        </div>
      </section>
    </div>
  );
}
