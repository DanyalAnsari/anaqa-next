"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Save, Plus, MapPin, User, Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Separator } from "@/components/ui/separator";

import { addressMutationSchema } from "../_lib/validations";
import { createAddress, updateAddress } from "../_lib/actions";
import type { Address } from "@/database/schemas";

type AddressFormValues = z.input<typeof addressMutationSchema>;

const DEFAULT_ADDRESS_VALUES: AddressFormValues = {
  label: "home",
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "SA",
  isDefault: false,
};

const ADDRESS_LABELS = [
  { value: "home", label: "Home" },
  { value: "office", label: "Office" },
  { value: "work", label: "Work" },
  { value: "other", label: "Other" },
];

const COUNTRIES = [
  { value: "SA", label: "Saudi Arabia" },
  { value: "AE", label: "United Arab Emirates" },
  { value: "KW", label: "Kuwait" },
  { value: "BH", label: "Bahrain" },
  { value: "QA", label: "Qatar" },
  { value: "OM", label: "Oman" },
  { value: "US", label: "United States" },
  { value: "GB", label: "United Kingdom" },
];

interface AddressFormProps {
  mode: "create" | "edit";
  addressId?: string;
  initialData?: Address | null;
}

export function AddressForm({
  mode,
  addressId,
  initialData,
}: AddressFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEditing = mode === "edit";

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressMutationSchema),
    mode: "onBlur",
    defaultValues: initialData
      ? {
          label: initialData.label,
          fullName: initialData.fullName,
          phone: initialData.phone,
          street: initialData.street,
          city: initialData.city,
          state: initialData.state,
          postalCode: initialData.postalCode,
          country: initialData.country,
          isDefault: initialData.isDefault,
        }
      : DEFAULT_ADDRESS_VALUES,
  });

  const onSubmit = (values: AddressFormValues) => {
    startTransition(async () => {
      try {
        if (isEditing && addressId) {
          const result = await updateAddress(addressId, values);
          if (result.success) {
            toast.success("Address updated", {
              description: "Your address changes have been saved.",
            });
            router.push("/account/addresses");
            router.refresh();
          } else {
            toast.error(result.error || "Failed to update address");
          }
        } else {
          const result = await createAddress(values);
          if (result.success) {
            toast.success("Address added", {
              description: "Your new address has been created successfully.",
            });
            router.push("/account/addresses");
            router.refresh();
          } else {
            toast.error(result.error || "Failed to add address");
          }
        }
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  };

  return (
    <Card className="border-border/50 bg-background/50 backdrop-blur-sm">
      <CardHeader className="py-4 border-b border-border/10 bg-muted/30">
        <CardTitle className="text-lg font-medium">
          {isEditing ? "Address Details" : "New Address Information"}
        </CardTitle>
        <CardDescription>
          {isEditing
            ? "Update the contact and delivery details for this address."
            : "Fill in the required fields to save a new shipping location."}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
          noValidate
        >
          {/* Section 1: Contact Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <User className="h-4 w-4 text-primary" />
              <span>Contact Information</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Controller
                name="fullName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Full Name</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Jane Doe"
                      disabled={isPending}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="phone"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Phone Number</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="tel"
                      aria-invalid={fieldState.invalid}
                      placeholder="+966 50 123 4567"
                      disabled={isPending}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </div>

          <Separator className="border-border/40" />

          {/* Section 2: Delivery Location */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              <span>Delivery Address</span>
            </div>

            <Controller
              name="street"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Street Address</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="123 King Fahd Road, Apt 4B"
                    disabled={isPending}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Controller
                name="city"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>City</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Riyadh"
                      disabled={isPending}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="state"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>State / Province</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Riyadh Province"
                      disabled={isPending}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="postalCode"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Postal Code</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="12345"
                      disabled={isPending}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="country"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Country</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isPending}
                  >
                    <SelectTrigger id={field.name}>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Separator className="border-border/40" />

          {/* Section 3: Preferences */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Tag className="h-4 w-4 text-primary" />
              <span>Preferences</span>
            </div>

            <Controller
              name="label"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Address Label</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isPending}
                  >
                    <SelectTrigger id={field.name}>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {ADDRESS_LABELS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    Helps you quickly identify this address during checkout.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="isDefault"
              control={form.control}
              render={({ field }) => (
                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 p-4">
                  <div className="space-y-0.5">
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-sm font-medium cursor-pointer"
                    >
                      Set as default address
                    </FieldLabel>
                    <FieldDescription>
                      This address will be pre-selected on your checkout orders.
                    </FieldDescription>
                  </div>
                  <Switch
                    id={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isPending || (isEditing && initialData?.isDefault)}
                  />
                </div>
              )}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              asChild
              disabled={isPending}
            >
              <Link href="/account/addresses">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={isPending || (isEditing && !form.formState.isDirty)}
              className="gap-2 min-w-32"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : isEditing ? (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add Address
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
