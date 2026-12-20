import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/admin/actions";
import OrderAlerts from "@/components/OrderAlerts";
import AdminNav from "@/components/AdminNav";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  // RLS enforces the same rule on the database; this only controls the UI.
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login");

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div className="wrap admin-top-row">
          <Link href="/admin" className="admin-brand">
            <img src="/logo.svg" alt="Y2K Wave" className="logo-img" />
            <span>Admin</span>
          </Link>
          <AdminNav />
          <div className="admin-actions">
            <Link href="/" target="_blank" className="meta">View store ↗</Link>
            <form action={signOut}>
              <button className="btn ghost" type="submit">Log out</button>
            </form>
          </div>
        </div>
      </header>

      <main className="wrap admin-main">
        <OrderAlerts />
        {children}
      </main>
    </div>
  );
}