import { createClient } from "@/lib/supabase/server";
import ConfirmButton from "@/components/ConfirmButton";
import { createCategory, deleteCategory, toggleCategory } from "./actions";

type Cat = {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string | null;
  image_url: string | null;
  is_active: boolean;
};

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const supabase = createClient();
  const { data } = await supabase
    .from("categories")
    .select("id,slug,name_en,name_ar,image_url,is_active")
    .order("name_en");
  const cats = (data ?? []) as Cat[];

  return (
    <>
      <div className="page-title">
        <h1>Categories</h1>
      </div>
      {searchParams.error && <p className="notice error">{searchParams.error}</p>}
      {searchParams.saved && <p className="notice">Category saved.</p>}
      {searchParams.deleted && <p className="notice">Category deleted.</p>}

      <h2 style={{ fontSize: 22, marginTop: 24 }}>Add category</h2>
      <form action={createCategory} className="form" style={{ marginBottom: 40 }}>
        <label>English name<input name="name_en" required /></label>
        <label>Arabic name (optional, defaults to English)<input name="name_ar" /></label>
        <label>Image<input name="image" type="file" accept="image/*" /></label>
        <button className="btn" type="submit">Add category</button>
      </form>

      <h2 style={{ fontSize: 22 }}>All categories</h2>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th></th><th>English</th><th>Arabic</th><th>Slug</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id}>
                <td>
                  {c.image_url ? <img src={c.image_url} alt="" className="thumb" /> : <span className="meta">—</span>}
                </td>
                <td>{c.name_en}</td>
                <td>{c.name_ar ?? "—"}</td>
                <td className="meta">{c.slug}</td>
                <td>{c.is_active ? "Enabled" : "Disabled"}</td>
                <td>
                  <div className="row">
                    <form action={toggleCategory}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="next" value={String(!c.is_active)} />
                      <button type="submit" className="btn ghost" style={{ padding: "4px 0", border: 0 }}>
                        {c.is_active ? "Disable" : "Enable"}
                      </button>
                    </form>
                    <ConfirmButton
                      action={deleteCategory}
                      fields={{ id: c.id }}
                      message={`Delete category "${c.name_en}"? This cannot be undone.`}
                      label="Delete"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
