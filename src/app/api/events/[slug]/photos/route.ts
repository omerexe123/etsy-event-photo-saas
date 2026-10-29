import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import {
  getEventBySlugSqlite,
  getPhotosByEventIdSqlite,
  getPhotosCountSqlite,
  createPhotoSqlite,
} from "@/utils/db/sqlite";
import { saveFileLocally } from "@/utils/storage/local";
import { getPackageConfig } from "@/utils/packages";
import { PackageType } from "@/types";

const useSqlite = process.env.USE_SQLITE === "true";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      const photos = getPhotosByEventIdSqlite(event.id);
      return NextResponse.json({ photos });
    }

    // 2. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        { error: "Supabase bağlantı bilgileri girilmemiş." },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();
    const { data: event, error: eventErr } = await supabase
      .from("events")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (eventErr || !event) {
      return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
    }

    const { data: photos, error: photoErr } = await supabase
      .from("photos")
      .select("id, event_id, image_url, uploader_name, caption, created_at")
      .eq("event_id", event.id)
      .order("created_at", { ascending: false });

    if (photoErr) {
      return NextResponse.json({ error: photoErr.message }, { status: 500 });
    }

    return NextResponse.json({ photos: photos || [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // FormData oku
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const uploader_name = (formData.get("uploader_name") as string | null) || null;
    const caption = (formData.get("caption") as string | null) || null;

    if (!file) {
      return NextResponse.json(
        { error: "Yüklenecek dosya seçilmedi." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Yalnızca resim dosyaları kabul edilir (JPG, PNG, WebP vb.)." },
        { status: 400 }
      );
    }

    // 1. SQLITE & LOCAL STORAGE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      // PAKET LİMİTİ KONTROLÜ
      const pkgConfig = getPackageConfig(event.package_type);
      if (pkgConfig.photoLimit !== null) {
        const currentCount = getPhotosCountSqlite(event.id);
        if (currentCount >= pkgConfig.photoLimit) {
          return NextResponse.json(
            {
              error: `Bu etkinlik ${pkgConfig.name} kapsamındadır ve maksimum fotoğraf limitine (${pkgConfig.photoLimit} fotoğraf) ulaşılmıştır.`,
              limit_reached: true,
              limit: pkgConfig.photoLimit,
            },
            { status: 403 }
          );
        }
      }

      const imageUrl = await saveFileLocally(event.id, file);

      const photoRecord = createPhotoSqlite({
        event_id: event.id,
        image_url: imageUrl,
        uploader_name: uploader_name ? uploader_name.trim() : null,
        caption: caption ? caption.trim() : null,
      });

      return NextResponse.json({ photo: photoRecord }, { status: 201 });
    }

    // 2. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        { error: "Supabase bağlantı bilgileri girilmemiş." },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();
    const { data: event, error: eventErr } = await supabase
      .from("events")
      .select("id, package_type")
      .eq("slug", slug)
      .maybeSingle();

    if (eventErr || !event) {
      return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
    }

    // PAKET LİMİTİ KONTROLÜ
    const pkgConfig = getPackageConfig(event.package_type as PackageType);
    if (pkgConfig.photoLimit !== null) {
      const { count } = await supabase
        .from("photos")
        .select("*", { count: "exact", head: true })
        .eq("event_id", event.id);

      if ((count || 0) >= pkgConfig.photoLimit) {
        return NextResponse.json(
          {
            error: `Bu etkinlik ${pkgConfig.name} kapsamındadır ve maksimum fotoğraf limitine (${pkgConfig.photoLimit} fotoğraf) ulaşılmıştır.`,
            limit_reached: true,
            limit: pkgConfig.photoLimit,
          },
          { status: 403 }
        );
      }
    }

    const bucketName = process.env.NEXT_PUBLIC_STORAGE_BUCKET || "event-photos";
    const fileExt = file.name.split(".").pop() || "jpg";
    const uniqueFileName = `${event.id}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadErr } = await supabase.storage
      .from(bucketName)
      .upload(uniqueFileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: `Storage yükleme hatası: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(uniqueFileName);

    const imageUrl = publicUrlData.publicUrl;

    const { data: photoRecord, error: insertErr } = await supabase
      .from("photos")
      .insert({
        event_id: event.id,
        image_url: imageUrl,
        uploader_name: uploader_name ? uploader_name.trim() : null,
        caption: caption ? caption.trim() : null,
      })
      .select()
      .single();

    if (insertErr) {
      return NextResponse.json(
        { error: `Fotoğraf kaydı eklenemedi: ${insertErr.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ photo: photoRecord }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Fotoğraf yüklenemedi";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
