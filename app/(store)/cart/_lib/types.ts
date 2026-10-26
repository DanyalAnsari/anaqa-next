export interface CartItemData {
  id: string;
  productId: string;
  size: string;
  quantity: number;
  price: number;
  productName: string;
  productSlug: string;
  productIsActive: boolean;
  currentStock: number;
  imageFilePath: string | null;
  imageAlt: string;
}

export interface CartData {
  items: CartItemData[];
  couponCode: string | null;
}
