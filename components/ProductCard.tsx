import Link from "next/link";
import { discountPercent, formatDA } from "@/lib/money";
import type { ProductRow } from "@/lib/types";

export default function ProductCard({ p }: { p: ProductRow }) {
  const images = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const discount = discountPercent(p.price, p.old_price);
  const discounted = discount > 0;

  return (
    <Link href={`/product/${p.slug}`} className="card">
      <div className="img">
        {images[0] ? <img src={images[0].url} alt={p.name_en} /> : <span className="meta">No image</span>}
      </div>
      <div className="name">{p.name_en}</div>
      <div className="row">
        <span className="price">{formatDA(p.price)}</span>
        {discounted && <span className="old">{formatDA(p.old_price!)}</span>}
        {discounted && <span className="badge">-{discount}%</span>}
      </div>
      <div className="meta">{p.stock_quantity > 0 ? "In stock" : "Out of stock"}</div>
    </Link>
  );
}
