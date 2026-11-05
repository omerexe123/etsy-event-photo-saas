import { isR2Configured, uploadToR2, deleteFromR2 } from "./r2";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { saveFileLocally } from "./local";
import fs from "node:fs";
import path from "node:path";

export interface UploadPhotoOptions {
  eventId: string;
  file: File;
  fileExt?: string;
}

export interface UploadResult {
  imageUrl: string;
  storageProvider: "r2" | "supabase" | "local";
}

/**
 * Fotoğrafı aktif depolama sağlayıcısına yükler:
 * Öncelik:
 * 1. Cloudflare R2 (Sıfır bant genişliği maliyeti, 10GB bedava)
 * 2. Supabase Storage (1GB bedava)
 * 3. Yerel Disk (Localhost & SQLite modu)
 */
export async function uploadEventPhoto(options: UploadPhotoOptions): Promise<UploadResult> {
  const { eventId, file } = options;
  const fileExt = options.fileExt || file.name.split(".").pop() || "webp";
  const uniqueKey = `${eventId}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const contentType = file.type || "image/webp";

  // 1. Cloudflare R2 Aktif mi?
  if (isR2Configured()) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const imageUrl = await uploadToR2(uniqueKey, buffer, contentType);
    return { imageUrl, storageProvider: "r2" };
  }

  // 2. Supabase Storage Aktif mi?
  if (isSupabaseConfiguredServer()) {
    const supabase = createServerSupabaseClient();
    const bucketName = process.env.NEXT_PUBLIC_STORAGE_BUCKET || "event-photos";
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadErr } = await supabase.storage
      .from(bucketName)
      .upload(uniqueKey, buffer, {
        contentType,
        upsert: false,
        cacheControl: "31536000",
      });

    if (uploadErr) {
      throw new Error(`Supabase Storage yükleme hatası: ${uploadErr.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(uniqueKey);

    return { imageUrl: publicUrlData.publicUrl, storageProvider: "supabase" };
  }

  // 3. Fallback: Yerel Disk (SQLite Modu)
  const localUrl = await saveFileLocally(eventId, file);
  return { imageUrl: localUrl, storageProvider: "local" };
}

/**
 * 72 saat sonra silinecek veya manuel silinen fotoğrafı fiziksel depodan kaldırır.
 */
export async function deleteEventPhoto(imageUrl: string): Promise<boolean> {
  try {
    // 1. Cloudflare R2 mi?
    if (isR2Configured() && (imageUrl.includes("r2.dev") || imageUrl.includes(process.env.CLOUDFLARE_R2_PUBLIC_URL || ""))) {
      const publicBase = (process.env.CLOUDFLARE_R2_PUBLIC_URL || "").replace(/\/+$/, "");
      let key = imageUrl;
      if (publicBase && key.startsWith(publicBase)) {
        key = key.replace(publicBase, "").replace(/^\/+/, "");
      } else {
        const urlObj = new URL(imageUrl);
        key = urlObj.pathname.replace(/^\/+/, "");
      }
      return await deleteFromR2(key);
    }

    // 2. Supabase Storage mi?
    if (isSupabaseConfiguredServer() && imageUrl.includes("supabase.co/storage")) {
      const supabase = createServerSupabaseClient();
      const bucketName = process.env.NEXT_PUBLIC_STORAGE_BUCKET || "event-photos";
      const parts = imageUrl.split(`/storage/v1/object/public/${bucketName}/`);
      if (parts.length > 1) {
        const filePath = parts[1];
        await supabase.storage.from(bucketName).remove([filePath]);
        return true;
      }
    }

    // 3. Yerel Dosya mı?
    if (imageUrl.startsWith("/uploads/")) {
      const diskPath = path.join(process.cwd(), "public", imageUrl);
      if (fs.existsSync(diskPath)) {
        fs.unlinkSync(diskPath);
        return true;
      }
    }

    return false;
  } catch (err) {
    console.error("Fotoğraf silme hatası:", err);
    return false;
  }
}
