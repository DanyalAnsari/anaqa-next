import { notFound } from "next/navigation";
import { getProductById, getCategories } from "../../_lib/queries";
import { ProductForm } from "../../_components/product-form";
import { updateProduct } from "./_lib/actions";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProductById(id),
    getCategories(),
  ]);
  if (!product) notFound();

  const handleUpdate = updateProduct.bind(null, id);

  return (
    <ProductForm
      product={product}
      categories={categories}
      action={handleUpdate}
    />
  );
}
