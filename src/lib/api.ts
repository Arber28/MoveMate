import { supabase } from "./supabase";
import type { Item, ItemInput } from "./types";

/** Nur die Spalten, die die App wirklich nutzt – statt `select("*")`. */
export const ITEM_COLUMNS =
  "id,title,room,priority,link,price,paid_price,country,status,image_url,created_at";

const IMAGE_BUCKET = "position-images";

export async function fetchItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from("items")
    .select(ITEM_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Item[];
}

export async function createItem(input: ItemInput): Promise<Item> {
  const { data, error } = await supabase
    .from("items")
    .insert(input)
    .select(ITEM_COLUMNS)
    .single();

  if (error) throw error;
  return data as Item;
}

export async function updateItem(id: number, patch: Partial<ItemInput>): Promise<Item> {
  const { data, error } = await supabase
    .from("items")
    .update(patch)
    .eq("id", id)
    .select(ITEM_COLUMNS)
    .single();

  if (error) throw error;
  return data as Item;
}

export async function deleteItem(id: number): Promise<void> {
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) throw error;
}

/**
 * Verkleinert iPhone-Fotos (oft 3–8 MB) vor dem Upload auf max. 1600 px JPEG.
 * Fällt bei Problemen auf die Originaldatei zurück – es geht also nichts verloren.
 */
export async function compressImage(file: File, maxSize = 1600, quality = 0.82): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!blob || blob.size >= file.size) return file;
    return blob;
  } catch {
    return file;
  }
}

export async function uploadImage(file: File): Promise<string> {
  const body = await compressImage(file);
  const ext = body.type === "image/jpeg" ? "jpg" : (file.name.split(".").pop() || "img").toLowerCase();
  // Eindeutiger, URL-sicherer Dateiname (Umlaute/Leerzeichen im Originalnamen machten Probleme).
  const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(fileName, body, {
    // Dateinamen sind eindeutig und werden nie überschrieben → 1 Jahr cachebar.
    cacheControl: "31536000",
    contentType: body.type || file.type,
    upsert: false,
  });
  if (error) throw error;

  return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(fileName).data.publicUrl;
}
