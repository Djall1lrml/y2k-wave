import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addProductImages, removeProductImage, updateProduct } from "../actions";

type Img = { id: string; url: string; sort_order: number };

type Detail = {
  id: string;
  name_en: string;
  brand: string | null;
  description_en: string | null;
  category_id: string;
  price: number;
  old_price: number | null;
  stock_quantity: number;
  is_featured: boolean;
  is_active: boolean;
  product_images: Img[];
};

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { [key: string]: string | undefined };
}) {
  const supabase = createClient();

  const [{ data }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*, product_images(id,url,sort_order)").eq("id", params.id).single(),
    supabase.from("categories").select("id,name_en").order("name_en"),
  ]);

  if (!data) notFound();
  const p = data as unknown as Detail;
  const images = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <>
      <div className="page-title">
        <h1>Edit product</h1>
      </div>
      {searchParams.error && <p className="notice error">{searchParams.error}</p>}
      {searchParams.saved && <p className="notice">Saved.</p>}

      <form action={updateProduct} className="form" style={{ marginBottom: 40 }}>
        <input type="hidden" name="id" value={p.id} />
        <label>Name<input name="name_en" defaultValue={p.name_en} required /></label>
        <label>Brand<input name="brand" defaultValue={p.brand ?? ""} /></label>
        <label>
          Category
          <select name="category_id" defaultValue={p.category_id} required>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.name_en}</option>
            ))}
          </select>
        </label>
        <label>Price (DA)<input name="price" type="number" min="0" step="1" defaultValue={p.price} required /></label>
        <label>Previous price (DA, optional)<input name="old_price" type="number" min="0" step="1" defaultValue={p.old_price ?? ""} /></label>
        <label>Stock<input name="stock_quantity" type="number" min="0" step="1" defaultValue={p.stock_quantity} /></label>
        <label>Description<textarea name="description_en" rows={4} defaultValue={p.description_en ?? ""} /></label>
        <label className="row"><input type="checkbox" name="is_featured" defaultChecked={p.is_featured} /> Featured</label>
        <label className="row"><input type="checkbox" name="is_active" defaultChecked={p.is_active} /> Active (visible in store)</label>
        <button className="btn" type="submit">Save changes</button>
      </form>

      <h2 style={{ fontSize: 22 }}>Images</h2>
      {images.length === 0 && <p className="meta">No images yet.</p>}
      <div className="image-grid">
        {images.map((img) => (
          <div key={img.id} className="stat" style={{ padding: 8 }}>
            <img src={img.url} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover" }} />
            <form action={removeProductImage}>
              <input type="hidden" name="product_id" value={p.id} />
              <input type="hidden" name="image_id" value={img.id} />
              <input type="hidden" name="url" value={img.url} />
              <button type="submit" className="btn ghost" style={{ padding: "4px 0", border: 0, color: "#b00000" }}>
                Remove
              </button>
            </form>
          </div>
        ))}
      </div>

      <form action={addProductImages} className="form">
        <input type="hidden" name="id" value={p.id} />
        <label>Add images (select several)<input name="images" type="file" accept="image/*" multiple /></label>
        <button className="btn" type="submit">Upload</button>
      </form>
    </>
  );
}
