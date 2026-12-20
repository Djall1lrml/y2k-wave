export type ProductImage = { url: string; sort_order: number };

export type ProductRow = {
  id: string;
  slug: string;
  name_en: string;
  brand: string | null;
  description_en: string | null;
  condition: "new" | "used" | "refurbished";
  price: number;
  old_price: number | null;
  stock_quantity: number;
  is_featured: boolean;
  product_images: ProductImage[];
  categories?: { slug: string; name_en: string } | null;
};
