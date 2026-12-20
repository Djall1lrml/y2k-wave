import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDA } from "@/lib/money";
import { DELIVERY_LABELS, DELIVERY_STATUSES, ORDER_STATUSES } from "@/lib/orders";
import PrintButton from "@/components/PrintButton";
import { updateDeliveryStatus, updateOrderStatus } from "../actions";

type Detail = {
  id: string;
  order_number: number;
  customer_name: string;
  phone: string;
  commune: string | null;
  address: string;
  notes: string | null;
  delivery_method: "home" | "desk";
  delivery_status: string;
  delivery_fee: number;
  subtotal: number;
  total: number;
  status: string;
  payment_method: string;
  created_at: string;
  wilayas: { code: number; name_en: string } | null;
  order_items: { id: string; product_name: string; unit_price: number; quantity: number }[];
  order_status_history: { status: string; changed_at: string }[];
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { [key: string]: string | undefined };
}) {
  const supabase = createClient();
  const { data } = await supabase
    .from("orders")
    .select("*, wilayas(code,name_en), order_items(id,product_name,unit_price,quantity), order_status_history(status,changed_at)")
    .eq("id", params.id)
    .single();

  if (!data) notFound();
  const o = data as unknown as Detail;
  const history = [...o.order_status_history].sort((a, b) => a.changed_at.localeCompare(b.changed_at));
  const back = `/admin/orders/${o.id}`;

  return (
    <>
      <div className="row no-print" style={{ justifyContent: "space-between", marginBottom: 12 }}>
        <Link href="/admin/orders">← Back to orders</Link>
        <PrintButton />
      </div>

      <div className="page-title">
        <h1>Order #{o.order_number}</h1>
      </div>
      {searchParams.error && <p className="notice error">{searchParams.error}</p>}
      {searchParams.saved && <p className="notice">Saved.</p>}

      <div className="detail-grid">
        <section>
          <h2 style={{ fontSize: 22 }}>Customer</h2>
          <p>
            {o.customer_name}<br />
            {o.phone}<br />
            {o.wilayas ? `${o.wilayas.code} · ${o.wilayas.name_en}` : "—"}
            {o.commune ? `, ${o.commune}` : ""}<br />
            {o.address}
          </p>
          {o.notes && <p className="meta">Note: {o.notes}</p>}
          <p className="meta">
            {o.delivery_method === "home" ? "Home delivery" : "Stop desk"} · cash on delivery · placed{" "}
            {o.created_at.slice(0, 16).replace("T", " ")}
          </p>
        </section>

        <section className="no-print">
          <h2 style={{ fontSize: 22 }}>Status</h2>
          <form action={updateOrderStatus} className="row" style={{ marginBottom: 12 }}>
            <input type="hidden" name="id" value={o.id} />
            <input type="hidden" name="back" value={back} />
            <select name="status" defaultValue={o.status}>
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="submit" className="btn">Update order</button>
          </form>
          <form action={updateDeliveryStatus} className="row">
            <input type="hidden" name="id" value={o.id} />
            <input type="hidden" name="back" value={back} />
            <select name="delivery_status" defaultValue={o.delivery_status}>
              {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{DELIVERY_LABELS[s]}</option>)}
            </select>
            <button type="submit" className="btn">Update delivery</button>
          </form>
        </section>
      </div>

      <h2 style={{ fontSize: 22, marginTop: 28 }}>Items</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Product</th><th>Unit price</th><th>Qty</th><th>Line total</th></tr></thead>
          <tbody>
            {o.order_items.map((i) => (
              <tr key={i.id}>
                <td>{i.product_name}</td>
                <td className="price">{formatDA(i.unit_price)}</td>
                <td>{i.quantity}</td>
                <td className="price">{formatDA(i.unit_price * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="summary" style={{ maxWidth: 360, marginTop: 16 }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span>Subtotal</span><span className="price">{formatDA(o.subtotal)}</span>
        </div>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span>Delivery</span><span className="price">{formatDA(o.delivery_fee)}</span>
        </div>
        <div className="row total" style={{ justifyContent: "space-between" }}>
          <span>Total</span><span>{formatDA(o.total)}</span>
        </div>
      </div>

      <h2 style={{ fontSize: 22, marginTop: 32 }}>History</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Status</th><th>When</th></tr></thead>
          <tbody>
            {history.map((h, idx) => (
              <tr key={idx}>
                <td>{h.status}</td>
                <td className="meta">{h.changed_at.slice(0, 16).replace("T", " ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
