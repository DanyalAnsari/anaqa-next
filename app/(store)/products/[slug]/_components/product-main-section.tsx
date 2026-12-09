import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { Truck, RotateCcw, ShieldCheck } from "lucide-react";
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
import { VariantSelectionProvider } from "./variant-selection";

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
      <div className="container-wide pt-6 md:pt-8">
        <div>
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

      <section className="pb-16 pt-6 md:pb-24 md:pt-8">
        <div className="container-wide">
          <VariantSelectionProvider>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
            <ProductGallery
              variants={actionProduct.variants}
              initialVariantId={baseVariant?.id}
              productTitle={prod.name}
            />
            </div>

            <div className="space-y-8 lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
              <ProductInfo product={infoProduct} />
              <ProductActions product={actionProduct} />
              <ul className="divide-y border-y text-sm">
                {[
                  { icon: Truck, text: "Complimentary shipping over 200 SAR" },
                  { icon: RotateCcw, text: "Returns accepted within 30 days" },
                  { icon: ShieldCheck, text: "Secure checkout with Stripe" },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 py-3 text-muted-foreground">
                    <Icon className="size-4 shrink-0" strokeWidth={1.5} />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          </VariantSelectionProvider>

          <ProductDetailTabs product={tabsProduct} />
        </div>
      </section>
    </>
  );
}
