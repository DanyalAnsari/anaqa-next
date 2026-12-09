import { CollectionCard } from "@/components/shared/collection-card";
import { PageHeader } from "@/components/shared/page-header";
import { GsapReveal } from "@/components/ui/gsap-reveal";
import { getAllCollections } from "./[slug]/_lib/queries";

export default async function CollectionsPage() {
  const collections = await getAllCollections();
  const [lead, ...rest] = collections;

  return (
    <div className="container-wide pb-20 pt-10 md:pb-28 md:pt-14">
      <PageHeader
        size="display"
        eyebrow="Collections"
        title="Curated capsules"
        description="Each collection is a small, considered edit — designed to work together and to last."
      />

      {!lead ? (
        <div className="border-b py-24 text-center">
          <p className="font-serif text-3xl">No collections yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            New capsules are on their way.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-16 md:mt-14 md:space-y-24">
          <CollectionCard collection={lead} index={0} variant="large" />
          {rest.length > 0 && (
            <GsapReveal
              stagger={0.08}
              className="grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3"
            >
              {rest.map((coll, i) => (
                <CollectionCard key={coll.id} collection={coll} index={i + 1} />
              ))}
            </GsapReveal>
          )}
        </div>
      )}
    </div>
  );
}
