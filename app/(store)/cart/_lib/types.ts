export interface CartItemData {
  id: string;
  variantId: string;
  productId: string;
  sku: string;
  size: string;
  quantity: number;
  price: number;
  currentStock: number;
  productName: string;
  productSlug: string;
  productIsActive: boolean;
  imageFilePath: string | null;
  imageAlt: string;
}

export interface CartData {
  items: CartItemData[];
  couponCode: string | null;
}
