"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const LIST = "/admin/products";
const BUCKET = "product-images";

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "product"
  );
}

function failTo(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function revalidateStore() {
  revalidatePath("/");
  revalidatePath("/shop");
}

function readFiles(formData: FormData, key: string): File[] {
  return formData
    .getAll(key)
    .filter((v): v is File => v instanceof File && v.size > 0);
}

function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

async function uploadImages(supabase: SupabaseClient, folder: string, files: File[]) {
  const urls: string[] = [];
  for (const file of files) {
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName(file.name)}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: false });
    if (error) throw new Error(error.message);
    urls.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
  }
  return urls;
}

// Turns a public URL back into a storage path so the file can be removed.
function pathFromPublicUrl(url: string): string | null {
  const marker = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

function readFields(formData: FormData, back: string) {
  const name = String(formData.get("name_en") ?? "").trim();
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock_quantity") ?? 0);
  const oldRaw = String(formData.get("old_price") ?? "").trim();
  const oldPrice = oldRaw === "" ? null : Number(oldRaw);

  if (!name) failTo(back, "Name is required.");
  if (!formData.get("category_id")) failTo(back, "Choose a category.");
  if (!Number.isFinite(price) || price < 0) failTo(back, "Price must be 0 or more.");
  if (!Number.isInteger(stock) || stock < 0) failTo(back, "Stock must be a whole number, 0 or more.");
  if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < price)) {
    failTo(back, "Previous price must be empty or at least the price.");
  }

  return {
    name,
    brand: String(formData.get("brand") ?? "").trim() || null,
    description: String(formData.get("description_en") ?? "").trim() || null,
    categoryId: String(formData.get("category_id")),
    price,
    oldPrice,
    stock,
    featured: formData.get("is_featured") === "on",
    active: formData.get("is_active") === "on",
  };
}

async function attachImages(
  supabase: SupabaseClient,
  productId: string,
  files: File[],
  back: string
) {
  if (files.length === 0) return;

  const { count } = await supabase
    .from("product_images")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId);

  let urls: string[];
  try {
    urls = await uploadImages(supabase, `products/${productId}`, files);
  } catch (e) {
    failTo(back, e instanceof Error ? e.message : "Image upload failed.");
  }

  const { error } = await supabase.from("product_images").insert(
    urls.map((url, i) => ({
      product_id: productId,
      url,
      sort_order: (count ?? 0) + i,
    }))
  );
  if (error) failTo(back, error.message);
}

export async function createProduct(formData: FormData) {
  const supabase = createClient();
  const f = readFields(formData, LIST);

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      category_id: f.categoryId,
      slug: `${slugify(f.name)}-${Date.now().toString(36)}`,
      name_en: f.name,
      brand: f.brand,
      description_en: f.description,
      price: f.price,
      old_price: f.oldPrice,
      stock_quantity: f.stock,
      is_featured: f.featured,
      is_active: f.active,
    })
    .select("id")
    .single();

  if (error || !product) failTo(LIST, error?.message ?? "Could not save the product.");

  await attachImages(supabase, product.id, readFiles(formData, "images"), LIST);

  revalidateStore();
  redirect(`${LIST}?saved=1`);
}

export async function updateProduct(formData: FormData) {
  const supabase = createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) failTo(LIST, "Missing product.");
  const back = `${LIST}/${id}`;

  const f = readFields(formData, back);

  const { error } = await supabase
    .from("products")
    .update({
      category_id: f.categoryId,
      name_en: f.name,
      brand: f.brand,
      description_en: f.description,
      price: f.price,
      old_price: f.oldPrice,
      stock_quantity: f.stock,
      is_featured: f.featured,
      is_active: f.active,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) failTo(back, error.message);

  revalidateStore();
  redirect(`${back}?saved=1`);
}

export async function addProductImages(formData: FormData) {
  const supabase = createClient();
  const id = String(formData.get("id") ?? "");
  const back = `${LIST}/${id}`;
  const files = readFiles(formData, "images");
  if (files.length === 0) failTo(back, "Choose at least one image.");

  await attachImages(supabase, id, files, back);

  revalidateStore();
  redirect(`${back}?saved=1`);
}

export async function removeProductImage(formData: FormData) {
  const supabase = createClient();
  const productId = String(formData.get("product_id") ?? "");
  const imageId = String(formData.get("image_id") ?? "");
  const url = String(formData.get("url") ?? "");
  const back = `${LIST}/${productId}`;

  const { error } = await supabase.from("product_images").delete().eq("id", imageId);
  if (error) failTo(back, error.message);

  const path = pathFromPublicUrl(url);
  if (path) await supabase.storage.from(BUCKET).remove([path]);

  revalidateStore();
  redirect(`${back}?saved=1`);
}

export async function deleteProduct(formData: FormData) {
  const supabase = createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) failTo(LIST, "Missing product id.");

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) failTo(LIST, error.message);

  revalidateStore();
  redirect(`${LIST}?deleted=1`);
}
