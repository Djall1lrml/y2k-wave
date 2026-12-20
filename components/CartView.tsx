"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/browser";
import { readCart, writeCart, type CartItem } from "@/lib/cart";
import { formatDA } from "@/lib/money";

type Wilaya = {
  code: number;
  name_en: string;
  name_ar: string;
  home_fee: number | null;
  desk_fee: number | null;
  estimated_days: string | null;
};

export default function CartView() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [wilayaCode, setWilayaCode] = useState<number | "">("");
  const [method, setMethod] = useState<"home" | "desk">("home");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    setItems(readCart());
    setReady(true);
    createClient()
      .from("wilayas")
      .select("code,name_en,name_ar,home_fee,desk_fee,estimated_days")
      .eq("is_delivery_enabled", true)
      .order("code")
      .then(({ data }) => setWilayas((data ?? []) as Wilaya[]));
  }, []);

  function update(next: CartItem[]) {
    setItems(next);
    writeCart(next);
  }

  function setQty(id: string, qty: number, stock: number) {
    update(items.map((i) => (i.id === id ? { ...i, quantity: Math.min(Math.max(1, qty), stock) } : i)));
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const selected = wilayas.find((w) => w.code === wilayaCode);
  const fee = selected ? (method === "home" ? selected.home_fee : selected.desk_fee) : null;
  const feeAvailable = fee !== null;
  const total = subtotal + (fee ?? 0);

  async function placeOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (wilayaCode === "") return;
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    // Only IDs, quantities and the wilaya code go to the server. Prices, stock and fees are read there.
    const { data, error } = await createClient().rpc("place_order", {
      p_customer: {
        full_name: String(fd.get("full_name") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        wilaya_code: wilayaCode,
        commune: String(fd.get("commune") ?? ""),
        address: String(fd.get("address") ?? ""),
        notes: String(fd.get("notes") ?? ""),
      },
      p_items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      p_delivery_method: method,
    });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    writeCart([]);
    setItems([]);
    setReference(String(data).slice(0, 8).toUpperCase());
  }

  if (!ready) return null;

  if (reference) {
    return (
      <div>
        <h1>Order placed</h1>
        <p>Reference <span className="price">{reference}</span>. We will call you to confirm. Payment is on delivery.</p>
        <Link href="/shop" className="btn" style={{ marginTop: 16 }}>Continue shopping</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <h1>Your bag is empty</h1>
        <Link href="/shop" className="btn">Shop the collection</Link>
      </div>
    );
  }

  return (
    <div>
      <h1>Bag</h1>
      <div className="cart-list">
        {items.map((i) => (
          <div className="cart-line" key={i.id}>
            {i.image ? <img src={i.image} alt={i.name} /> : <span className="ph" />}
            <div>
              <div>{i.name}</div>
              <div className="meta">{formatDA(i.price)}</div>
              <button
                type="button"
                className="btn ghost"
                style={{ padding: "4px 0", border: 0 }}
                onClick={() => update(items.filter((x) => x.id !== i.id))}
              >
                Remove
              </button>
            </div>
            <input
              type="number"
              min={1}
              max={i.stock}
              aria-label={`Quantity for ${i.name}`}
              value={i.quantity}
              onChange={(e) => setQty(i.id, Number(e.target.value) || 1, i.stock)}
            />
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 32 }}>Checkout</h2>
      <form className="form" onSubmit={placeOrder} style={{ maxWidth: "none" }}>
        <div className="checkout-grid">
          <label>Full name<input name="full_name" required /></label>
          <label>Phone<input name="phone" type="tel" required /></label>
          <label>
            Wilaya
            <select
              value={wilayaCode}
              onChange={(e) => setWilayaCode(e.target.value ? Number(e.target.value) : "")}
              required
            >
              <option value="">Choose…</option>
              {wilayas.map((w) => (
                <option key={w.code} value={w.code}>{w.code} · {w.name_en} ({w.name_ar})</option>
              ))}
            </select>
          </label>
          <label>Commune<input name="commune" /></label>
          <label className="span-2">Address<textarea name="address" rows={2} required /></label>
          <label className="span-2">Notes (optional)<textarea name="notes" rows={2} /></label>
        </div>

        <fieldset className="method">
          <legend>Delivery</legend>
          <label className="row">
            <input type="radio" name="method" checked={method === "home"} onChange={() => setMethod("home")} />
            Home delivery
          </label>
          <label className="row">
            <input type="radio" name="method" checked={method === "desk"} onChange={() => setMethod("desk")} />
            Stop desk
          </label>
        </fieldset>

        <div className="summary">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span>Subtotal</span><span className="price">{formatDA(subtotal)}</span>
          </div>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span>Delivery{selected?.estimated_days ? ` · ${selected.estimated_days}` : ""}</span>
            <span className="price">
              {!selected ? "Choose a wilaya" : feeAvailable ? formatDA(fee!) : "Not available for this option"}
            </span>
          </div>
          <div className="row total" style={{ justifyContent: "space-between" }}>
            <span>Total</span><span>{formatDA(total)}</span>
          </div>
          <p className="meta">Cash on delivery.</p>
        </div>

        {error && <p className="notice error">{error}</p>}
        <button
          className="btn"
          type="submit"
          disabled={busy || items.length === 0 || wilayaCode === "" || !feeAvailable}
        >
          {busy ? "Placing order…" : "Place order"}
        </button>
      </form>
    </div>
  );
}
