import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/admin/actions";
import OrderAlerts from "@/components/OrderAlerts";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  // RLS enforces the same rule on the database; this only controls the UI.
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login");

  return (
    <div className="wrap admin">
      <aside>
        <nav aria-label="Admin">
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/orders">Orders</Link>
          <Link href="/admin/products">Products</Link>
          <Link href="/admin/categories">Categories</Link>
          <Link href="/admin/wilayas">Delivery</Link>
          <Link href="/" target="_blank">View store ↗</Link>
          <form action={signOut}>
            <button className="btn ghost" type="submit" style={{ padding: "6px 0", border: 0 }}>Log out</button>
          </form>
        </nav>
      </aside>
      <div style={{ minWidth: 0 }}>
        <OrderAlerts />
        {children}
      </div>
    </div>
  );
}
