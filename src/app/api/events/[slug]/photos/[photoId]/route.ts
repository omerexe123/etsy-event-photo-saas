import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { getEventBySlugSqlite, deletePhotoSqlite, updatePhotoStatusSqlite } from "@/utils/db/sqlite";

const useSqlite = process.env.USE_SQLITE === "true";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string; photoId: string }> }
) {
  try {
    const { slug, photoId } = await params;
    const body = await request.json();
    const { admin_password, is_approved } = body;

    if (typeof is_approved !== "boolean") {
      return NextResponse.json({ error: "is_approved alanı boolean olmalıdır." }, { status: 400 });
    }

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      if (event.admin_password !== admin_password) {
        return NextResponse.json(
          { error: "Yetkisiz işlem! Şifre geçersiz." },
          { status: 401 }
        );
      }

      const success = updatePhotoStatusSqlite(photoId, event.id, is_approved);
      if (!success) {
        return NextResponse.json({ error: "Fotoğraf bulunamadı veya güncellenemedi." }, { status: 404 });
      }

      return NextResponse.json({ success: true, is_approved });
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
      .select("id, admin_password")
      .eq("slug", slug)
      .maybeSingle();

    if (eventErr || !event) {
      return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
    }

    if (event.admin_password !== admin_password) {
      return NextResponse.json(
        { error: "Yetkisiz işlem! Şifre geçersiz." },
        { status: 401 }
      );
    }

    const { error: updateErr } = await supabase
      .from("photos")
      .update({ is_approved })
      .eq("id", photoId)
      .eq("event_id", event.id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, is_approved });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string; photoId: string }> }
) {
  try {
    const { slug, photoId } = await params;
    const { admin_password } = await request.json();

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      if (event.admin_password !== admin_password) {
        return NextResponse.json(
          { error: "Yetkisiz işlem! Şifre geçersiz." },
          { status: 401 }
        );
      }

      const success = deletePhotoSqlite(photoId, event.id);
      if (!success) {
        return NextResponse.json({ error: "Fotoğraf bulunamadı veya silinemedi." }, { status: 404 });
      }

      return NextResponse.json({ success: true });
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
      .select("id, admin_password")
      .eq("slug", slug)
      .maybeSingle();

    if (eventErr || !event) {
      return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
    }

    if (event.admin_password !== admin_password) {
      return NextResponse.json(
        { error: "Yetkisiz işlem! Şifre geçersiz." },
        { status: 401 }
      );
    }

    const { data: photo, error: photoErr } = await supabase
      .from("photos")
      .select("id, image_url")
      .eq("id", photoId)
      .eq("event_id", event.id)
      .maybeSingle();

    if (photoErr || !photo) {
      return NextResponse.json({ error: "Fotoğraf bulunamadı." }, { status: 404 });
    }

    const bucketName = process.env.NEXT_PUBLIC_STORAGE_BUCKET || "event-photos";
    try {
      const urlParts = photo.image_url.split(`/${bucketName}/`);
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from(bucketName).remove([filePath]);
      }
    } catch (e) {
      console.warn("Storage silme atlandı:", e);
    }

    const { error: deleteErr } = await supabase
      .from("photos")
      .delete()
      .eq("id", photoId);

    if (deleteErr) {
      return NextResponse.json({ error: deleteErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
