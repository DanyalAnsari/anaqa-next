import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getProductBySlug } from "../_lib/queries";
import { ProductGallery } from "./product-gallery";
import { ProductActions } from "./product-action";
import { ProductInfo } from "./product-info";
import { ProductDetailTabs } from "./product-details-tab";

type ProductPromise = ReturnType<typeof getProductBySlug>;

export default async function ProductMainSection({
  productPromise,
}: {
  productPromise: ProductPromise;
}) {
  const prod = await productPromise;

  if (!prod) notFound();

  const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL"];

  const sortedVariants = [...prod.variants].sort((a, b) => {
    const ai = sizeOrder.indexOf(a.size);
    const bi = sizeOrder.indexOf(b.size);

    if (ai === -1 && bi === -1) return a.size.localeCompare(b.size);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });

  const baseVariant =
    sortedVariants.find((v) => v.isPrimary) ?? sortedVariants[0];
  const baseImages = baseVariant?.variantImages ?? [];

  const infoProduct = {
    name: prod.name,
    shortDescription: prod.shortDescription ?? null,
    price: Number(prod.price),
    comparePrice: prod.comparePrice ? Number(prod.comparePrice) : null,
    averageRating: Number(prod.averageRating),
    reviewCount: prod.reviewCount,
    totalStock: prod.totalStock,
    category: prod.category ?? null,
    gender: prod.gender ?? "",
  };

  const actionProduct = {
    ...prod,
    price: String(prod.price),
    images: baseImages.map((img, i) => ({
      id: `${baseVariant?.id ?? "base"}-${i}`,
      filePath: img.image_path,
      altText: prod.name,
      position: i,
    })),
    variants: sortedVariants.map((v) => ({
      id: v.id,
      size: v.size,
      stock: v.stock,
      sku: v.sku,
      isPrimary: v.isPrimary,
      variantImages: v.variantImages ?? [],
    })),
  };

  const tabsProduct = {
    description: prod.description ?? null,
    tags: prod.tags ?? [],
  };

  const breadcrumbs = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    prod.category
      ? {
          href: `/shop?category=${prod.category.slug}`,
          label: prod.category.name,
        }
      : null,
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <>
      <div className="bg-secondary/30 py-4">
        <div className="container-wide">
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((item) => (
                <Fragment key={item.href}>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link href={item.href}>{item.label}</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </Fragment>
              ))}
              <BreadcrumbItem>
                <BreadcrumbPage>{prod.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <section className="py-8 md:py-12">
        <div className="container-wide">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <ProductGallery
              variants={actionProduct.variants}
              initialVariantId={baseVariant?.id}
              productTitle={prod.name}
            />

            <div className="lg:sticky lg:top-24 lg:self-start space-y-6">
              <ProductInfo product={infoProduct} />
              <Separator />
              <ProductActions product={actionProduct} />
            </div>
          </div>

          <ProductDetailTabs product={tabsProduct} />
        </div>
      </section>
    </>
  );
}
