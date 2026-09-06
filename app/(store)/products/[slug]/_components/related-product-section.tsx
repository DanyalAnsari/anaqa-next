import { ProductCard } from "@/components/shared/product-card";
import { db } from "@/database";
import { getProductBySlug } from "@/database/data/products";
import { product } from "@/database/schemas";
import { and, desc, eq, ne } from "drizzle-orm";
import { notFound } from "next/navigation";

type ProductPromise = ReturnType<typeof getProductBySlug>;

export default async function RelatedProductSection({
  productPromise,
}: {
  productPromise: ProductPromise;
}) {
  const prod = await productPromise;

  if (!prod) return notFound();

  const relatedProducts = await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      comparePrice: product.comparePrice,
      averageRating: product.averageRating,
      reviewCount: product.reviewCount,
      totalStock: product.totalStock,
    })
    .from(product)
    .where(
      and(
        eq(product.isActive, true),
        eq(product.categoryId, prod.categoryId),
        ne(product.id, prod.id),
      ),
    )
    .orderBy(desc(product.soldCount))
    .limit(4);

  const serializedRelated = relatedProducts.map((p) => {
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.price),
      comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
      averageRating: Number(p.averageRating),
      reviewCount: p.reviewCount,
      totalStock: p.totalStock,
      image: {
        filePath: "",
        altText: p.name,
      },
    };
  });

  return (
    serializedRelated.length > 0 && (
      <section className="py-12 md:py-16 bg-secondary/30">
        <div className="container-wide">
          <h2 className="text-2xl font-medium mb-8">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {serializedRelated.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    )
  );
}
