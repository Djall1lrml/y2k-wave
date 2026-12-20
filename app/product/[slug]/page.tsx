import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AddToCart from "@/components/AddToCart";
import { discountPercent, formatDA } from "@/lib/money";
import type { ProductRow } from "@/lib/types";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select("*, product_images(url,sort_order), categories(slug,name_en)")
    .eq("slug", params.slug)
    .eq("is_active", true)
    .single();

  if (!data) notFound();
  const p = data as unknown as ProductRow;
  const images = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const discount = discountPercent(p.price, p.old_price);

  return (
    <section className="wrap section product">
      <div>
        <div className="main-img">
          {images[0] ? <img src={images[0].url} alt={p.name_en} /> : <span className="meta">No image</span>}
        </div>
        {images.length > 1 && (
          <div className="thumbs">
            {images.map((img) => <img key={img.url} src={img.url} alt="" />)}
          </div>
        )}
      </div>

      <div style={{ display: "grid", gap: 16 }}>
        {p.brand && <div className="meta">{p.brand}</div>}
        <h1 style={{ fontSize: 40 }}>{p.name_en}</h1>
        <div className="row">
          <span className="big-price">{formatDA(p.price)}</span>
          {p.old_price && p.old_price > p.price && <span className="old">{formatDA(p.old_price)}</span>}
          {discount > 0 && <span className="badge">-{discount}%</span>}
        </div>
        <div className="meta">
          {p.condition} · {p.stock_quantity > 0 ? `${p.stock_quantity} in stock` : "Out of stock"}
        </div>
        {p.description_en && <p>{p.description_en}</p>}
        <AddToCart
          product={{
            id: p.id,
            slug: p.slug,
            name: p.name_en,
            price: p.price,
            image: images[0]?.url ?? null,
            stock: p.stock_quantity,
          }}
        />
      </div>
    </section>
  );
}
