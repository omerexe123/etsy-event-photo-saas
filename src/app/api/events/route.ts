import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import {
  createEventSqlite,
  getEventBySlugSqlite,
  getLicenseByKeySqlite,
} from "@/utils/db/sqlite";
import { DEFAULT_THEME, EVENT_TEMPLATES } from "@/utils/themePresets";
import { PackageType } from "@/types";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, slug, admin_password, theme_settings, event_date, extra_note, license_key } = body;

    if (!title || !slug || !admin_password) {
      return NextResponse.json(
        { error: "Etkinlik adı, slug ve yönetici şifresi zorunludur." },
        { status: 400 }
      );
    }

    if (!license_key || typeof license_key !== "string" || !license_key.trim()) {
      return NextResponse.json(
        { error: "Etkinlik oluşturmak için geçerli bir Etsy lisans anahtarı gereklidir." },
        { status: 400 }
      );
    }

    const cleanKey = license_key.trim().toUpperCase();

    // 1. SQLITE MODU
    if (useSqlite) {
      const license = getLicenseByKeySqlite(cleanKey);
      if (!license) {
        return NextResponse.json(
          { error: "Geçersiz lisans anahtarı. Lütfen Etsy siparişinizdeki kodu girin." },
          { status: 404 }
        );
      }

      if (license.is_used) {
        return NextResponse.json(
          { error: "Bu lisans anahtarı daha önce kullanılmış. Her lisans tek seferliktir." },
          { status: 409 }
        );
      }

      const existing = getEventBySlugSqlite(slug);
      if (existing) {
        return NextResponse.json(
          { error: "Bu URL uzantısı (slug) zaten kullanımda. Lütfen başka bir tane seçin." },
          { status: 409 }
        );
      }

      // Pakete göre uygun varsayılan şablonu belirle
      let baseTemplate = DEFAULT_THEME;
      if (license.package_type === "newyear") {
        const nyTemplate = EVENT_TEMPLATES.find((t) => t.category === "Yılbaşı");
        if (nyTemplate) {
          baseTemplate = {
            ...baseTemplate,
            ...nyTemplate,
            templateId: nyTemplate.id,
          };
        }
      }

      const mergedTheme = {
        ...baseTemplate,
        welcomeTitle: `${title} Albümüne Hoş Geldiniz`,
        eventDate:
          event_date ||
          theme_settings?.eventDate ||
          new Date().toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
        extraNote: extra_note || theme_settings?.extraNote || "",
        ...theme_settings,
      };

      const newEvent = createEventSqlite({
        title,
        slug,
        admin_password,
        license_id: license.id,
        package_type: license.package_type,
        theme_settings: mergedTheme,
      });

      return NextResponse.json({ event: newEvent }, { status: 201 });
    }

    // 2. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        {
          error:
            "Supabase bağlantı bilgileri girilmemiş! .env.local dosyasını kontrol edin.",
        },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();

    // Lisansı doğrula
    const { data: license, error: licErr } = await supabase
      .from("licenses")
      .select("id, license_key, package_type, is_used")
      .eq("license_key", cleanKey)
      .maybeSingle();

    if (licErr || !license) {
      return NextResponse.json(
        { error: "Geçersiz lisans anahtarı. Lütfen Etsy siparişinizdeki kodu girin." },
        { status: 404 }
      );
    }

    if (license.is_used) {
      return NextResponse.json(
        { error: "Bu lisans anahtarı daha önce kullanılmış. Her lisans tek seferliktir." },
        { status: 409 }
      );
    }

    const { data: existing, error: checkErr } = await supabase
      .from("events")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (checkErr) {
      return NextResponse.json(
        {
          error: `Veritabanı bağlantı hatası: ${checkErr.message}. Supabase tablosunun kurulu olduğundan emin olun.`,
        },
        { status: 500 }
      );
    }

    if (existing) {
      return NextResponse.json(
        { error: "Bu URL uzantısı (slug) zaten kullanımda. Lütfen başka bir tane seçin." },
        { status: 409 }
      );
    }

    let baseTemplate = DEFAULT_THEME;
    if (license.package_type === "newyear") {
      const nyTemplate = EVENT_TEMPLATES.find((t) => t.category === "Yılbaşı");
      if (nyTemplate) {
        baseTemplate = {
          ...baseTemplate,
          ...nyTemplate,
          templateId: nyTemplate.id,
        };
      }
    }

    const mergedTheme = {
      ...baseTemplate,
      welcomeTitle: `${title} Albümüne Hoş Geldiniz`,
      eventDate:
        event_date ||
        theme_settings?.eventDate ||
        new Date().toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      extraNote: extra_note || theme_settings?.extraNote || "",
      ...theme_settings,
    };

    // Event kaydı
    const { data: newEvent, error: insertErr } = await supabase
      .from("events")
      .insert({
        title,
        slug,
        admin_password,
        license_id: license.id,
        package_type: license.package_type as PackageType,
        theme_settings: mergedTheme,
      })
      .select()
      .single();

    if (insertErr) {
      return NextResponse.json(
        { error: `Etkinlik kaydedilemedi: ${insertErr.message}` },
        { status: 500 }
      );
    }

    // Lisansı kullanıldı olarak işaretle
    await supabase
      .from("licenses")
      .update({ is_used: true, used_at: new Date().toISOString() })
      .eq("id", license.id);

    return NextResponse.json({ event: newEvent }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
