import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductCard } from "@/components/shared/product-card";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { getCollectionDetail } from "./_lib/queries";

interface CollectionDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CollectionDetailPage({
  params,
}: CollectionDetailPageProps) {
  const { slug } = await params;

  const coll = await getCollectionDetail(slug);
  if (!coll) notFound();

  const products = coll.products;

  return (
    <>
      <section className="grid lg:min-h-[70svh] lg:grid-cols-2">
        <div className="container-wide flex flex-col justify-between gap-12 py-10 md:py-14 lg:mx-0 lg:max-w-none lg:pr-16">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 self-start text-[12px] font-medium uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            All collections
          </Link>
          <div>
            <p className="eyebrow">
              Collection · {products.length}{" "}
              {products.length === 1 ? "piece" : "pieces"}
            </p>
            <h1 className="display-xl mt-5">{coll.name}</h1>
            {coll.description && (
              <p className="mt-6 max-w-md text-muted-foreground md:text-lg">
                {coll.description}
              </p>
            )}
          </div>
        </div>
        {coll.imageFilePath && (
          <div className="relative aspect-4/5 sm:aspect-video lg:aspect-auto">
            <Image
              src={coll.imageFilePath}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </section>

      <section className="editorial-spacing border-t">
        <div className="container-wide">
          {products.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-3xl">Arriving soon</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Pieces for this collection are being finished in the atelier.
              </p>
            </div>
          ) : (
            <GsapReveal
              stagger={0.06}
              className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14 lg:grid-cols-4"
            >
              {products.map((p, idx) => (
                <ProductCard key={p.id} product={p} priority={idx < 4} />
              ))}
            </GsapReveal>
          )}
        </div>
      </section>
    </>
  );
}
