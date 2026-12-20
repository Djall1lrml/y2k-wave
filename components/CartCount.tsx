"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readCart } from "@/lib/cart";

export default function CartCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(readCart().reduce((n, i) => n + i.quantity, 0));
    sync();
    window.addEventListener("cart-change", sync);
    window.addEventListener("storage", sync); // other tabs
    return () => {
      window.removeEventListener("cart-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return <Link href="/cart" aria-label={`Bag, ${count} items`}>Bag ({count})</Link>;
}
