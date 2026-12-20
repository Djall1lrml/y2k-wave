import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDA } from "@/lib/money";
import ConfirmButton from "@/components/ConfirmButton";
import { createProduct, deleteProduct } from "./actions";

type Row = {
  id: string;
  name_en: string;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  categories: { name_en: string } | null;
};

export default async function ProductsAdmin({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const supabase = createClient();

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("id,name_en").order("name_en"),
    supabase
      .from("products")
      .select("id,name_en,price,stock_quantity,is_active,categories(name_en)")
      .order("created_at", { ascending: false }),
  ]);

  const rows = (products ?? []) as unknown as Row[];

  return (
    <>
      <div className="page-title">
        <h1>Products</h1>
      </div>
      {searchParams.error && <p className="notice error">{searchParams.error}</p>}
      {searchParams.saved && <p className="notice">Product saved.</p>}
      {searchParams.deleted && <p className="notice">Product deleted.</p>}

      <h2 style={{ fontSize: 22, marginTop: 24 }}>Add product</h2>
      <form action={createProduct} className="form" style={{ marginBottom: 40 }}>
        <label>Name<input name="name_en" required /></label>
        <label>Brand<input name="brand" /></label>
        <label>
          Category
          <select name="category_id" required defaultValue="">
            <option value="" disabled>Choose…</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.name_en}</option>
            ))}
          </select>
        </label>
        <label>Price (DA)<input name="price" type="number" min="0" step="1" required /></label>
        <label>Previous price (DA, optional)<input name="old_price" type="number" min="0" step="1" /></label>
        <label>Stock<input name="stock_quantity" type="number" min="0" step="1" defaultValue="1" /></label>
        <label>Description<textarea name="description_en" rows={4} /></label>
        <label>Images (select several)<input name="images" type="file" accept="image/*" multiple /></label>
        <label className="row"><input type="checkbox" name="is_featured" /> Featured</label>
        <label className="row"><input type="checkbox" name="is_active" defaultChecked /> Active</label>
        <button className="btn" type="submit">Save product</button>
      </form>

      <h2 style={{ fontSize: 22 }}>All products</h2>
      <table className="table">
        <thead>
          <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id}>
              <td><Link href={`/admin/products/${p.id}`}>{p.name_en}</Link></td>
              <td>{p.categories?.name_en ?? "—"}</td>
              <td className="price">{formatDA(p.price)}</td>
              <td className={p.stock_quantity <= 5 ? "low" : undefined}>{p.stock_quantity}</td>
              <td>{p.is_active ? "Active" : "Hidden"}</td>
              <td>
                <ConfirmButton
                  action={deleteProduct}
                  fields={{ id: p.id }}
                  message={`Delete "${p.name_en}"? This cannot be undone.`}
                  label="Delete"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
