import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Dashboard() {
  const supabase = createClient();
  const count = { count: "exact" as const, head: true };

  const [products, orders, pending, lowStock] = await Promise.all([
    supabase.from("products").select("id", count),
    supabase.from("orders").select("id", count),
    supabase.from("orders").select("id", count).eq("status", "pending"),
    supabase.from("products").select("id", count).lte("stock_quantity", 5),
  ]);

  const stats: [string, number][] = [
    ["Products", products.count ?? 0],
    ["Orders", orders.count ?? 0],
    ["Pending", pending.count ?? 0],
    ["Low stock (5 or fewer)", lowStock.count ?? 0],
  ];

  return (
    <>
      <div className="page-title">
        <h1>Dashboard</h1>
      </div>
      <div className="stats">
        {stats.map(([label, value]) => (
          <div className="stat" key={label}>
            <span className="meta">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="row">
        <Link href="/admin/products" className="btn">Add product</Link>
        <Link href="/admin/orders" className="btn ghost">View orders</Link>
        <Link href="/admin/categories" className="btn ghost">Categories</Link>
      </div>
    </>
  );
}
