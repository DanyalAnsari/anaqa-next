import { getCategories } from "../_lib/queries";
import { ProductForm } from "../_components/product-form";
import { createProduct } from "./_lib/actions";

export default async function NewProductPage() {
  const categories = await getCategories();
  return <ProductForm categories={categories} action={createProduct} />;
}
