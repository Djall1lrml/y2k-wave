import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import type { ProductRow } from "@/lib/types";

export default async function HomePage() {
  const supabase = createClient();

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("slug,name_en,image_url").eq("is_active", true).order("name_en"),
    supabase
      .from("products")
      .select("*, product_images(url,sort_order)")
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const featured = (products ?? []) as unknown as ProductRow[];

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Timeless future.</h1>
          <p className="sub">Accessories from another era</p>
          <div className="row">
            <a href="#featured" className="btn">Explore collection</a>
            <Link href="/shop" className="btn ghost">Shop now</Link>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-art-text">
            <span className="hero-tag">New collection</span>
            <p>Limited drop. Chrome watches and metallic accessories, while stock lasts.</p>
        </div>
         <span className="hero-star" aria-hidden="true">★</span>
       </div>
      </section>

      <section className="wrap section" id="categories">
        <h2>Categories</h2>
        <div className="cats">
          {(categories ?? []).map((c) => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`} className="cat">
              {c.image_url && <img src={c.image_url} alt="" className="cat-img" />}
              <strong>{c.name_en}</strong>
              <span className="meta">View products →</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="featured" className="wrap section">
        <h2>Featured</h2>
        <div className="grid">
          {featured.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        {featured.length === 0 && <p className="meta">No products yet.</p>}
      </section>

      <section id="about" className="wrap section">
        <h2>About</h2>
        <p>Y2K Wave makes watches and metallic accessories inspired by early digital culture. Small runs, limited stock.</p>
      </section>
    </>
  );
}
