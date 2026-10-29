import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { getEventBySlugSqlite, updateEventSqlite } from "@/utils/db/sqlite";
import { saveFileLocally } from "@/utils/storage/local";
import { getPackageConfig } from "@/utils/packages";
import { PackageType } from "@/types";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const adminPassword = formData.get("admin_password") as string | null;

    if (!file) {
      return NextResponse.json({ error: "Görsel dosyası seçilmedi." }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Yalnızca resim dosyaları kabul edilir." }, { status: 400 });
    }

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      if (event.admin_password !== adminPassword) {
        return NextResponse.json({ error: "Yetkisiz işlem! Şifre geçersiz." }, { status: 401 });
      }

      const pkgConfig = getPackageConfig(event.package_type);
      if (!pkgConfig.canUploadCustomBg) {
        return NextResponse.json(
          {
            error: "Cihazdan özel arka plan görseli yükleme özelliği yalnızca Mega Bundle paketinde mevcuttur.",
            required_tier: "mega_bundle",
          },
          { status: 403 }
        );
      }

      const imageUrl = await saveFileLocally(event.id, file);

      const updatedTheme = {
        ...event.theme_settings,
        backgroundType: "image" as const,
        backgroundImageUrl: imageUrl,
      };

      updateEventSqlite(slug, { theme_settings: updatedTheme });

      return NextResponse.json({ imageUrl, theme: updatedTheme });
    }

    // 2. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json({ error: "Supabase bağlantısı eksik." }, { status: 500 });
    }

    const supabase = createServerSupabaseClient();
    const { data: event, error: eventErr } = await supabase
      .from("events")
      .select("id, admin_password, package_type, theme_settings")
      .eq("slug", slug)
      .maybeSingle();

    if (eventErr || !event) {
      return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
    }

    if (event.admin_password !== adminPassword) {
      return NextResponse.json({ error: "Yetkisiz işlem! Şifre geçersiz." }, { status: 401 });
    }

    const pkgConfig = getPackageConfig(event.package_type as PackageType);
    if (!pkgConfig.canUploadCustomBg) {
      return NextResponse.json(
        {
          error: "Cihazdan özel arka plan görseli yükleme özelliği yalnızca Mega Bundle paketinde mevcuttur.",
          required_tier: "mega_bundle",
        },
        { status: 403 }
      );
    }

    const bucketName = process.env.NEXT_PUBLIC_STORAGE_BUCKET || "event-photos";
    const fileExt = file.name.split(".").pop() || "jpg";
    const uniqueFileName = `${event.id}/bg-${Date.now()}.${fileExt}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadErr } = await supabase.storage
      .from(bucketName)
      .upload(uniqueFileName, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json({ error: `Storage hatası: ${uploadErr.message}` }, { status: 500 });
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(uniqueFileName);

    const imageUrl = publicUrlData.publicUrl;

    const currentTheme = typeof event.theme_settings === "object" ? event.theme_settings : {};
    const updatedTheme = {
      ...currentTheme,
      backgroundType: "image",
      backgroundImageUrl: imageUrl,
    };

    await supabase
      .from("events")
      .update({ theme_settings: updatedTheme })
      .eq("id", event.id);

    return NextResponse.json({ imageUrl, theme: updatedTheme });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Arka plan yüklenemedi";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
