import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDA } from "@/lib/money";
import { ORDER_STATUSES } from "@/lib/orders";

type Recent = {
  id: string;
  order_number: number;
  customer_name: string;
  total: number;
  status: string;
  created_at: string;
};

export default async function Dashboard() {
  const supabase = createClient();
  const count = { count: "exact" as const, head: true };

  const [products, orders, pending, lowStock, categories, wilayas, recent] = await Promise.all([
    supabase.from("products").select("id", count),
    supabase.from("orders").select("id", count),
    supabase.from("orders").select("id", count).eq("status", "pending"),
    supabase.from("products").select("id", count).lte("stock_quantity", 5),
    supabase.from("categories").select("id", count),
    supabase.from("wilayas").select("code", count).eq("is_delivery_enabled", true),
    supabase
      .from("orders")
      .select("id,order_number,customer_name,total,status,created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const n = (r: { count: number | null }) => r.count ?? 0;
  const recentOrders = (recent.data ?? []) as Recent[];

  const stats: [string, number][] = [
    ["Pending orders", n(pending)],
    ["Products", n(products)],
    ["Orders", n(orders)],
    ["Low stock", n(lowStock)],
  ];

  const tiles = [
    { href: "/admin/orders", title: "Orders", desc: "Status, delivery and invoices", stat: `${n(orders)} total` },
    { href: "/admin/products", title: "Products", desc: "Add, edit and stock", stat: `${n(products)} products` },
    { href: "/admin/categories", title: "Categories", desc: "Names, images and visibility", stat: `${n(categories)} categories` },
    { href: "/admin/wilayas", title: "Delivery", desc: "Wilaya fees and timing", stat: `${n(wilayas)} enabled` },
  ];

  return (
    <>
      <div className="page-title">
        <h1>Dashboard</h1>
        <Link href="/admin/products" className="btn">Add product</Link>
      </div>

      <div className="stats">
        {stats.map(([label, value]) => (
          <div className="stat" key={label}>
            <span className="meta">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <p className="section-label">Manage</p>
      <div className="tile-grid">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="tile">
            <span className="tile-title">{t.title}</span>
            <span className="tile-desc">{t.desc}</span>
            <span className="tile-foot">
              <span>{t.stat}</span>
              <span className="arrow" aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>

      <p className="section-label">Recent orders</p>
      {recentOrders.length === 0 ? (
        <p className="meta">No orders yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/orders/${o.id}`}>#{o.order_number}</Link></td>
                  <td>{o.customer_name}</td>
                  <td className="price">{formatDA(o.total)}</td>
                  <td>{o.status}</td>
                  <td className="meta">{o.created_at.slice(0, 16).replace("T", " ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}