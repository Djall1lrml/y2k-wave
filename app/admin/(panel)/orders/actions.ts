"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isDeliveryStatus, isOrderStatus } from "@/lib/orders";

// Only allow redirects back inside the admin area.
function safeBack(value: string) {
  return value.startsWith("/admin/") ? value : "/admin/orders";
}

export async function updateOrderStatus(formData: FormData) {
  const supabase = createClient();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const to = safeBack(String(formData.get("back") ?? ""));

  if (!id || !isOrderStatus(status)) {
    redirect(`${to}?error=${encodeURIComponent("Invalid status.")}`);
  }

  // The database function handles stock restore and the history row.
  const { error } = await supabase.rpc("set_order_status", { p_order_id: id, p_status: status });
  if (error) redirect(`${to}?error=${encodeURIComponent(error.message)}`);

  redirect(`${to}?saved=1`);
}

export async function updateDeliveryStatus(formData: FormData) {
  const supabase = createClient();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("delivery_status") ?? "");
  const to = safeBack(String(formData.get("back") ?? ""));

  if (!id || !isDeliveryStatus(status)) {
    redirect(`${to}?error=${encodeURIComponent("Invalid delivery status.")}`);
  }

  const { error } = await supabase.from("orders").update({ delivery_status: status }).eq("id", id);
  if (error) redirect(`${to}?error=${encodeURIComponent(error.message)}`);

  redirect(`${to}?saved=1`);
}
