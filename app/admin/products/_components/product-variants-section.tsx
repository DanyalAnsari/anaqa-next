import { SIZES } from "../_lib/validations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Image as ImageIcon, Layers, Plus, Star, Trash2 } from "lucide-react";
import { VariantImageUploader } from "./variant-image-uploader";
import {
  Controller,
  type UseFormReturn,
  type UseFieldArrayReturn,
} from "react-hook-form";
import type { ProductFormInput, ProductFormValues } from "./product-form";

interface ProductVariantsSectionProps {
  form: UseFormReturn<ProductFormInput, unknown, ProductFormValues>;
  fieldArray: UseFieldArrayReturn<ProductFormInput, "variants">;
}

export function ProductVariantsSection({
  form,
  fieldArray,
}: ProductVariantsSectionProps) {
  const { fields, append, remove } = fieldArray;
  const { control, register, watch, setValue, formState: { errors } } = form;

  const setPrimaryVariant = (selectedIndex: number) => {
    fields.forEach((_, idx) => {
      setValue(`variants.${idx}.isPrimary`, idx === selectedIndex);
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base font-semibold">
              Variants & Media
            </CardTitle>
          </div>
          <CardDescription>
            Configure sizes, stock units, SKUs, and image paths per variant.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            append({
              size: "M",
              stock: 0,
              sku: "",
              isPrimary: fields.length === 0,
              imagesText: "",
            })
          }
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          Add Variant
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {errors.variants?.root && (
          <FieldError>{errors.variants.root.message}</FieldError>
        )}

        {fields.map((field, idx) => {
          const isPrimary = watch(`variants.${idx}.isPrimary`);

          return (
            <div
              key={field.id}
              className="space-y-3 rounded-lg border p-4 bg-muted/20"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">
                    Variant {idx + 1}
                  </span>
                  {isPrimary ? (
                    <Badge className="gap-1 bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-400">
                      <Star className="h-3 w-3 fill-amber-500" />
                      Base Variant
                    </Badge>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => setPrimaryVariant(idx)}
                    >
                      Set as Base
                    </Button>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:bg-destructive/10"
                  onClick={() => remove(idx)}
                  disabled={fields.length === 1}
                  aria-label="Remove variant"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Field>
                  <FieldLabel className="text-xs">Size *</FieldLabel>
                  <Controller
                    control={control}
                    name={`variants.${idx}.size`}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SIZES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field>
                  <FieldLabel className="text-xs">SKU *</FieldLabel>
                  <Input
                    {...register(`variants.${idx}.sku`)}
                    className="h-9 text-sm font-mono"
                    placeholder="e.g. ANQ-BLK-M"
                  />
                  {errors.variants?.[idx]?.sku && (
                    <FieldError className="text-xs">
                      {errors.variants[idx]?.sku?.message}
                    </FieldError>
                  )}
                </Field>

                <Field>
                  <FieldLabel className="text-xs">Inventory Units *</FieldLabel>
                  <Input
                    type="number"
                    min="0"
                    {...register(`variants.${idx}.stock`)}
                    className="h-9 text-sm tabular-nums"
                    placeholder="0"
                  />
                  {errors.variants?.[idx]?.stock && (
                    <FieldError className="text-xs">
                      {errors.variants[idx]?.stock?.message}
                    </FieldError>
                  )}
                </Field>
              </div>

              <Field className="pt-1">
                <FieldLabel className="text-xs flex items-center gap-1.5">
                  <ImageIcon className="h-3 w-3 text-muted-foreground" />
                  Variant Images (Auto-optimized WebP)
                </FieldLabel>
                <Controller
                  control={control}
                  name={`variants.${idx}.imagesText`}
                  render={({ field }) => (
                    <VariantImageUploader
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                <FieldDescription className="text-[11px]">
                  Upload images or enter comma-separated URLs. First image serves as base thumbnail.
                </FieldDescription>
              </Field>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
