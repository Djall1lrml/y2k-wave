"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const LIST = "/admin/categories";
const BUCKET = "product-images";

function failTo(message: string): never {
  redirect(`${LIST}?error=${encodeURIComponent(message)}`);
}

function revalidateStore() {
  revalidatePath("/");
  revalidatePath("/shop");
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "category"
  );
}

async function uploadCategoryImage(supabase: SupabaseClient, slug: string, file: File) {
  const name = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `categories/${slug}/${Date.now()}-${name}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function createCategory(formData: FormData) {
  const supabase = createClient();
  const nameEn = String(formData.get("name_en") ?? "").trim();
  const nameAr = String(formData.get("name_ar") ?? "").trim() || nameEn;
  if (!nameEn) failTo("English name is required.");

  const slug = slugify(nameEn);

  let imageUrl: string | null = null;
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    try {
      imageUrl = await uploadCategoryImage(supabase, slug, file);
    } catch (e) {
      failTo(e instanceof Error ? e.message : "Image upload failed.");
    }
  }

  const { error } = await supabase.from("categories").insert({
    slug,
    name_en: nameEn,
    name_ar: nameAr,
    image_url: imageUrl,
    is_active: true,
  });
  if (error) {
    failTo(error.code === "23505" ? "A category with this name already exists." : error.message);
  }

  revalidateStore();
  redirect(`${LIST}?saved=1`);
}

export async function toggleCategory(formData: FormData) {
  const supabase = createClient();
  const id = String(formData.get("id") ?? "");
  const next = formData.get("next") === "true";

  const { error } = await supabase.from("categories").update({ is_active: next }).eq("id", id);
  if (error) failTo(error.message);

  revalidateStore();
  redirect(LIST);
}

export async function deleteCategory(formData: FormData) {
  const supabase = createClient();
  const id = String(formData.get("id") ?? "");

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    // 23503 = foreign key violation: products still use this category.
    failTo(
      error.code === "23503"
        ? "This category still contains products. Move them to another category first."
        : error.message
    );
  }

  revalidateStore();
  redirect(`${LIST}?deleted=1`);
}
