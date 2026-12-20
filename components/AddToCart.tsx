"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { readCart, writeCart, type CartItem } from "@/lib/cart";

export default function AddToCart({ product }: { product: Omit<CartItem, "quantity"> }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const out = product.stock <= 0;

  function add() {
    const cart = readCart();
    const existing = cart.find((i) => i.id === product.id);
    const next = existing
      ? cart.map((i) =>
          i.id === product.id
            ? { ...i, stock: product.stock, quantity: Math.min(i.quantity + qty, product.stock) }
            : i
        )
      : [...cart, { ...product, quantity: Math.min(qty, product.stock) }];
    writeCart(next);
    setAdded(true);
  }

  return (
    <div className="form" style={{ maxWidth: 360 }}>
      <label>
        Quantity
        <input
          type="number"
          min={1}
          max={Math.max(product.stock, 1)}
          value={qty}
          disabled={out}
          onChange={(e) =>
            setQty(Math.min(Math.max(1, Number(e.target.value) || 1), Math.max(product.stock, 1)))
          }
        />
      </label>
      <button className="btn" disabled={out} onClick={add}>Add to bag</button>
      <button
        className="btn ghost"
        disabled={out}
        onClick={() => {
          add();
          router.push("/cart");
        }}
      >
        Buy now
      </button>
      {added && <p className="meta">Added to your bag.</p>}
    </div>
  );
}
