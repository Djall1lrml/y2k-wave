import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import type { ProductRow } from "@/lib/types";

type SearchParams = { [key: string]: string | undefined };

const SORTS: Record<string, [string, boolean]> = {
  newest: ["created_at", false],
  featured: ["is_featured", false],
  price_asc: ["price", true],
  price_desc: ["price", false],
  name: ["name_en", true],
};

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient();
  const category = searchParams.category ?? "";
  // Strip characters that break PostgREST filter syntax.
  const q = (searchParams.q ?? "").replace(/[,()%*]/g, "").trim();
  const min = Number(searchParams.min) || 0;
  const max = Number(searchParams.max) || 0;
  const sort = searchParams.sort && SORTS[searchParams.sort] ? searchParams.sort : "newest";

  const { data: categories } = await supabase
    .from("categories")
    .select("slug,name_en")
    .eq("is_active", true)
    .order("name_en");

  const activeCategory = (categories ?? []).find((c) => c.slug === category);
  const categoryUnknown = category !== "" && !activeCategory;

  let products: ProductRow[] = [];
  if (!categoryUnknown) {
    // Inner join so the category filter can run on the related row.
    let query = supabase
      .from("products")
      .select("*, product_images(url,sort_order), categories!inner(slug,name_en)")
      .eq("is_active", true);

    if (category) query = query.eq("categories.slug", category);
    if (q) query = query.or(`name_en.ilike.%${q}%,brand.ilike.%${q}%`);
    if (min > 0) query = query.gte("price", min);
    if (max > 0) query = query.lte("price", max);
    if (searchParams.stock === "in") query = query.gt("stock_quantity", 0);

    const [col, asc] = SORTS[sort];
    const { data } = await query.order(col, { ascending: asc });
    products = (data ?? []) as unknown as ProductRow[];
  }

  return (
    <section className="wrap section shop">
      <details className="side-panel">
  <summary className="btn ghost">Filters and categories</summary>
  <div className="side">
        <nav aria-label="Categories">
          <ul>
            <li><Link href="/shop" aria-current={!category ? "page" : undefined}>All</Link></li>
            {(categories ?? []).map((c) => (
              <li key={c.slug}>
                <Link href={`/shop?category=${c.slug}`} aria-current={category === c.slug ? "page" : undefined}>
                  {c.name_en}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <form className="form" action="/shop" method="get" style={{ maxWidth: "none" }}>
          {category && <input type="hidden" name="category" value={category} />}
          <label>Search<input name="q" defaultValue={q} /></label>
          <label>Min price (DA)<input name="min" type="number" min="0" defaultValue={searchParams.min} /></label>
          <label>Max price (DA)<input name="max" type="number" min="0" defaultValue={searchParams.max} /></label>
          <label>
            Availability
            <select name="stock" defaultValue={searchParams.stock ?? ""}>
              <option value="">All</option>
              <option value="in">In stock</option>
            </select>
          </label>
          <label>
            Sort
            <select name="sort" defaultValue={sort}>
              <option value="newest">Newest</option>
              <option value="featured">Featured</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
          <button className="btn" type="submit">Apply</button>
        </form>
        </div>
</details>

      <div style={{ minWidth: 0 }}>
        <div className="page-title">
          <h1>{activeCategory?.name_en ?? "All products"}</h1>
        </div>
        {categoryUnknown || products.length === 0 ? (
          <p className="meta">No products.</p>
        ) : (
          <div className="grid">
            {products.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </div>
    </section>
  );
}
