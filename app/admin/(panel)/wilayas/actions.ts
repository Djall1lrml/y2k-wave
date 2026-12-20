"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function parseFee(raw: FormDataEntryValue | null, label: string, back: string): number | null {
  const text = String(raw ?? "").trim();
  if (text === "") return null;
  const n = Number(text);
  if (!Number.isFinite(n) || n < 0) {
    redirect(`${back}?error=${encodeURIComponent(`${label} must be empty or 0 or more.`)}`);
  }
  return n;
}

export async function updateWilaya(formData: FormData) {
  const supabase = createClient();
  const code = Number(formData.get("code"));
  const q = String(formData.get("q") ?? "");
  const back = `/admin/wilayas${q ? `?q=${encodeURIComponent(q)}` : ""}`;

  const { error } = await supabase
    .from("wilayas")
    .update({
      home_fee: parseFee(formData.get("home_fee"), "Home fee", back),
      desk_fee: parseFee(formData.get("desk_fee"), "Desk fee", back),
      estimated_days: String(formData.get("estimated_days") ?? "").trim() || null,
      is_delivery_enabled: formData.get("is_delivery_enabled") === "on",
    })
    .eq("code", code);

  if (error) redirect(`${back}${back.includes("?") ? "&" : "?"}error=${encodeURIComponent(error.message)}`);

  revalidatePath("/cart");
  redirect(`${back}${back.includes("?") ? "&" : "?"}saved=${code}`);
}
