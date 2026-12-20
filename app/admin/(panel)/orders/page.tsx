import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDA } from "@/lib/money";
import { DELIVERY_LABELS, DELIVERY_STATUSES, ORDER_STATUSES, isOrderStatus } from "@/lib/orders";
import { updateDeliveryStatus, updateOrderStatus } from "./actions";

type Row = {
  id: string;
  order_number: number;
  customer_name: string;
  phone: string;
  total: number;
  status: string;
  delivery_status: string;
  created_at: string;
  wilayas: { name_en: string } | null;
  order_items: { quantity: number }[];
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const supabase = createClient();
  const q = (searchParams.q ?? "").replace(/[,()%*]/g, "").trim();
  const status = searchParams.status ?? "";
  const wilaya = searchParams.wilaya ?? "";

  let query = supabase
    .from("orders")
    .select("id,order_number,customer_name,phone,total,status,delivery_status,created_at,wilayas(name_en),order_items(quantity)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (q) query = query.or(`customer_name.ilike.%${q}%,phone.ilike.%${q}%`);
  if (isOrderStatus(status)) query = query.eq("status", status);
  if (wilaya) query = query.eq("wilaya_code", Number(wilaya));
  if (searchParams.from) query = query.gte("created_at", searchParams.from);
  if (searchParams.to) query = query.lte("created_at", `${searchParams.to}T23:59:59`);

  const [{ data }, { data: wilayas }] = await Promise.all([
    query,
    supabase.from("wilayas").select("code,name_en").order("code"),
  ]);
  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <div className="page-title">
        <h1>Orders</h1>
      </div>
      {searchParams.error && <p className="notice error">{searchParams.error}</p>}
      {searchParams.saved && <p className="notice">Saved.</p>}

      <form method="get" className="filters">
        <input name="q" placeholder="Name or phone" defaultValue={q} />
        <select name="status" defaultValue={status}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select name="wilaya" defaultValue={wilaya}>
          <option value="">All wilayas</option>
          {(wilayas ?? []).map((w) => (
            <option key={w.code} value={w.code}>{w.code} · {w.name_en}</option>
          ))}
        </select>
        <input type="date" name="from" defaultValue={searchParams.from ?? ""} />
        <input type="date" name="to" defaultValue={searchParams.to ?? ""} />
        <button className="btn" type="submit">Filter</button>
      </form>

      {rows.length === 0 ? (
        <p className="meta">No orders match.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th><th>Customer</th><th>Phone</th><th>Wilaya</th><th>Items</th>
                <th>Total</th><th>Date</th><th>Status</th><th>Delivery</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/orders/${o.id}`}>#{o.order_number}</Link></td>
                  <td>{o.customer_name}</td>
                  <td>{o.phone}</td>
                  <td>{o.wilayas?.name_en ?? "—"}</td>
                  <td>{o.order_items.reduce((n, i) => n + i.quantity, 0)}</td>
                  <td className="price">{formatDA(o.total)}</td>
                  <td className="meta">{o.created_at.slice(0, 16).replace("T", " ")}</td>
                  <td>
                    <form action={updateOrderStatus} className="row">
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="back" value="/admin/orders" />
                      <select name="status" defaultValue={o.status}>
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button type="submit" className="btn ghost" style={{ padding: "6px 8px" }}>Save</button>
                    </form>
                  </td>
                  <td>
                    <form action={updateDeliveryStatus} className="row">
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="back" value="/admin/orders" />
                      <select name="delivery_status" defaultValue={o.delivery_status}>
                        {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{DELIVERY_LABELS[s]}</option>)}
                      </select>
                      <button type="submit" className="btn ghost" style={{ padding: "6px 8px" }}>Save</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
