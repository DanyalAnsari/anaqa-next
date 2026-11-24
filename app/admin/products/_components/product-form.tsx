"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  DollarSign,
  Eye,
  Loader2,
  Package,
  Plus,
  Save,
  Tag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";

import { SIZES, GENDERS, type ProductInput } from "../_lib/validations";
import { ProductVariantsSection } from "./product-variants-section";
import type { ProductDetailDTO, CategoryOptionDTO } from "../_lib/dto";
import type { ActionResult } from "@/types";

const variantFormSchema = z.object({
  size: z.enum(SIZES),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  sku: z.string().trim().min(1, "SKU is required"),
  isPrimary: z.boolean().default(false),
  imagesText: z.string().optional(),
});

const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters"),
  description: z.string().trim().optional(),
  shortDescription: z.string().trim().optional(),
  price: z.coerce.number().min(0, "Price must be positive"),
  comparePrice: z
    .coerce
    .number()
    .min(0)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  categoryId: z.string().min(1, "Please select a category"),
  collectionId: z.string().optional(),
  tags: z.string().optional(),
  gender: z.enum(GENDERS),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  variants: z
    .array(variantFormSchema)
    .min(1, "At least one product variant is required"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type ProductFormInput = z.input<typeof productFormSchema>;

interface ProductFormProps {
  product?: ProductDetailDTO | null;
  categories: CategoryOptionDTO[];
  action: (data: ProductInput) => Promise<ActionResult<unknown>>;
}

export function ProductForm({ product, categories, action }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(product);

  const form = useForm<
    z.input<typeof productFormSchema>,
    unknown,
    ProductFormValues
  >({
    resolver: zodResolver(productFormSchema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description ?? "",
          shortDescription: product.shortDescription ?? "",
          price: product.price,
          comparePrice: product.comparePrice ?? undefined,
          categoryId: product.categoryId,
          collectionId: product.collectionId ?? "",
          tags: product.tags.join(", "),
          gender: product.gender as (typeof GENDERS)[number],
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          variants: product.variants.map((v) => ({
            size: v.size as (typeof SIZES)[number],
            stock: v.stock,
            sku: v.sku,
            isPrimary: v.isPrimary,
            imagesText:
              v.variantImages?.map((img) => img.image_path).join(", ") ?? "",
          })),
        }
      : {
          name: "",
          description: "",
          shortDescription: "",
          price: 0,
          categoryId: "",
          collectionId: "",
          tags: "",
          gender: "women",
          isActive: true,
          isFeatured: false,
          variants: [
            {
              size: "M",
              stock: 0,
              sku: "",
              isPrimary: true,
              imagesText: "",
            },
          ],
        },
  });

  const fieldArray = useFieldArray({
    control: form.control,
    name: "variants",
  });

  const { errors } = form.formState;

  function onSubmit(values: ProductFormValues) {
    startTransition(async () => {
      const hasPrimary = values.variants.some((v) => v.isPrimary);

      const formattedVariants = values.variants.map((v, idx) => {
        const isPrimary = hasPrimary ? v.isPrimary : idx === 0;
        const paths =
          v.imagesText
            ?.split(",")
            .map((p) => p.trim())
            .filter(Boolean) ?? [];

        const variantImages = paths.map((path, pIdx) => ({
          image_path: path,
          primary: pIdx === 0,
        }));

        return {
          size: v.size,
          stock: v.stock,
          sku: v.sku,
          isPrimary,
          variantImages,
        };
      });

      const payload: ProductInput = {
        name: values.name,
        description: values.description || undefined,
        shortDescription: values.shortDescription || undefined,
        price: values.price,
        comparePrice:
          typeof values.comparePrice === "number" && !isNaN(values.comparePrice)
            ? values.comparePrice
            : undefined,
        categoryId: values.categoryId,
        collectionId: values.collectionId || undefined,
        tags:
          values.tags
            ?.split(",")
            .map((t) => t.trim())
            .filter(Boolean) ?? [],
        gender: values.gender,
        isActive: values.isActive,
        isFeatured: values.isFeatured,
        variants: formattedVariants,
        loadedStock: product
          ? Object.fromEntries(product.variants.map((v) => [v.size, v.stock]))
          : undefined,
      };

      const result = await action(payload);

      if (result.success) {
        toast.success(
          isEditing
            ? "Product updated successfully"
            : "Product created successfully",
        );
        router.push("/admin/products");
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-5">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="h-9 w-9 text-muted-foreground"
          >
            <Link href="/admin/products" aria-label="Back to products">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">
                {isEditing ? "Edit Product" : "New Product"}
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              {isEditing
                ? "Manage product details, pricing, variants, and storefront visibility."
                : "Add a new product with multiple variants, images, and catalog categorization."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <Button
            type="button"
            variant="outline"
            asChild
            disabled={isPending}
          >
            <Link href="/admin/products">Cancel</Link>
          </Button>
          <Button
            type="button"
            disabled={isPending}
            onClick={form.handleSubmit(onSubmit)}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditing ? "Saving..." : "Creating..."}
              </>
            ) : (
              <>
                {isEditing ? (
                  <Save className="mr-2 h-4 w-4" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                {isEditing ? "Update Product" : "Create Product"}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main 2-Column Responsive Layout */}
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left Column: Primary Content (2 cols) */}
          <div className="space-y-6 lg:col-span-2">
            {/* General Info */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base font-semibold">
                    Product Details
                  </CardTitle>
                </div>
                <CardDescription>
                  Define the title, tagline, and full customer-facing description.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Field>
                  <FieldLabel htmlFor="product-name">Product Name *</FieldLabel>
                  <Input
                    id="product-name"
                    {...form.register("name")}
                    placeholder="e.g. Pure Silk Embroidered Abaya"
                  />
                  {errors.name && <FieldError>{errors.name.message}</FieldError>}
                </Field>

                <Field>
                  <FieldLabel htmlFor="product-short-description">
                    Short Tagline
                  </FieldLabel>
                  <Input
                    id="product-short-description"
                    {...form.register("shortDescription")}
                    placeholder="Brief highlight shown on search results and product cards"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="product-description">
                    Full Description
                  </FieldLabel>
                  <Textarea
                    id="product-description"
                    {...form.register("description")}
                    placeholder="Detailed craftsmanship, textile composition, fit details, and styling instructions..."
                    rows={6}
                  />
                </Field>
              </CardContent>
            </Card>

            {/* Pricing Section */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base font-semibold">Pricing</CardTitle>
                </div>
                <CardDescription>
                  Set base retail price and compare-at discount anchor in SAR.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="product-price">
                      Retail Price (SAR) *
                    </FieldLabel>
                    <Input
                      id="product-price"
                      type="number"
                      step="0.01"
                      min="0"
                      {...form.register("price")}
                      placeholder="0.00"
                    />
                    {errors.price && <FieldError>{errors.price.message}</FieldError>}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="product-compare-price">
                      Compare-at Price (SAR)
                    </FieldLabel>
                    <Input
                      id="product-compare-price"
                      type="number"
                      step="0.01"
                      min="0"
                      {...form.register("comparePrice")}
                      placeholder="Original undiscounted price"
                    />
                    <FieldDescription className="text-xs">
                      Optional strikethrough price to highlight promotions.
                    </FieldDescription>
                  </Field>
                </div>
              </CardContent>
            </Card>

            {/* Variants & Media Section */}
            <ProductVariantsSection
              form={form}
              fieldArray={fieldArray}
            />
          </div>

          {/* Right Column: Taxonomy, Status & Settings (1 col) */}
          <div className="space-y-6">
            {/* Status & Visibility */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base font-semibold">
                    Visibility & Status
                  </CardTitle>
                </div>
                <CardDescription>
                  Storefront discoverability and catalog publishing.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Controller
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <div className="flex items-center justify-between rounded-lg border p-3.5 bg-muted/20">
                      <div className="space-y-0.5">
                        <p className="font-medium text-sm">Active</p>
                        <p className="text-xs text-muted-foreground">
                          Publish product live to store
                        </p>
                      </div>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />

                <Controller
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <div className="flex items-center justify-between rounded-lg border p-3.5 bg-muted/20">
                      <div className="space-y-0.5">
                        <p className="font-medium text-sm">Featured</p>
                        <p className="text-xs text-muted-foreground">
                          Pin to storefront collections
                        </p>
                      </div>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />
              </CardContent>
            </Card>

            {/* Organization & Categorization */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base font-semibold">
                    Organization
                  </CardTitle>
                </div>
                <CardDescription>
                  Target audience, category taxonomy, and search tags.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Field>
                  <FieldLabel>Category *</FieldLabel>
                  <Controller
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category..." />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.categoryId && (
                    <FieldError>{errors.categoryId.message}</FieldError>
                  )}
                </Field>

                <Field>
                  <FieldLabel>Target Audience *</FieldLabel>
                  <Controller
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {GENDERS.map((g) => (
                            <SelectItem
                              key={g}
                              value={g}
                              className="capitalize"
                            >
                              {g}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="product-tags">
                    Tags (comma-separated)
                  </FieldLabel>
                  <Input
                    id="product-tags"
                    {...form.register("tags")}
                    placeholder="e.g. silk, embroidered, abaya"
                  />
                  <FieldDescription className="text-xs">
                    Assists with storefront filter discovery and search.
                  </FieldDescription>
                </Field>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sticky Mobile/Desktop Footer Action Bar */}
        <div className="mt-8 flex items-center justify-end gap-3 border-t pt-5 pb-8">
          <Button
            type="button"
            variant="outline"
            asChild
            disabled={isPending}
          >
            <Link href="/admin/products">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditing ? "Saving Changes..." : "Creating Product..."}
              </>
            ) : (
              <>
                {isEditing ? (
                  <Save className="mr-2 h-4 w-4" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                {isEditing ? "Update Product" : "Create Product"}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
