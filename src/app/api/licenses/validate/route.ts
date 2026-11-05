import { NextResponse } from "next/server";
import { getLicenseByKeySqlite, createLicenseSqlite } from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { getPackageConfig } from "@/utils/packages";
import { PackageType } from "@/types";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { license_key } = body;

    if (!license_key || typeof license_key !== "string" || !license_key.trim()) {
      return NextResponse.json(
        { error: "Lütfen geçerli bir lisans anahtarı girin." },
        { status: 400 }
      );
    }

    let cleanKey = license_key.trim().toUpperCase();

    // Eğer doğrudan 10 haneli sipariş numarası girildiyse otomatik anahtar formatına çevir
    const digitsOnly = cleanKey.replace(/\D/g, "");
    if (digitsOnly.length === 10 && !cleanKey.startsWith("WED-")) {
      cleanKey = `WED-${digitsOnly}-2026`;
    }

    // 1. SQLITE MODU
    if (useSqlite) {
      let license = getLicenseByKeySqlite(cleanKey);

      // 10 haneli test siparişleri için anında oluştur
      if (!license && digitsOnly.length === 10) {
        license = createLicenseSqlite(cleanKey, "wedding");
      }

      if (!license) {
        return NextResponse.json(
          { error: "Geçersiz lisans anahtarı. Lütfen Etsy siparişinizdeki kodu kontrol edin." },
          { status: 404 }
        );
      }

      if (license.is_used) {
        return NextResponse.json(
          {
            error: "Bu lisans anahtarı daha önce kullanılmış. Her lisans yalnızca 1 etkinlik için geçerlidir.",
            already_used: true,
            used_at: license.used_at,
          },
          { status: 409 }
        );
      }

      const packageConfig = getPackageConfig(license.package_type);

      return NextResponse.json({
        valid: true,
        license: {
          id: license.id,
          license_key: license.license_key,
          package_type: license.package_type,
          is_used: false,
        },
        package: packageConfig,
      });
    }

    // 2. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        { error: "Supabase bağlantısı yapılandırılmamış." },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();
    let { data: license, error } = await supabase
      .from("licenses")
      .select("id, license_key, package_type, is_used, created_at, used_at")
      .eq("license_key", cleanKey)
      .maybeSingle();

    // Eğer veritabanında yoksa ve 10 haneli sipariş kodundan türemişse Supabase'e ekle
    if (!license && digitsOnly.length === 10) {
      const { data: created, error: createErr } = await supabase
        .from("licenses")
        .insert({
          license_key: cleanKey,
          package_type: "wedding",
          is_used: false,
        })
        .select()
        .single();

      if (!createErr && created) {
        license = created;
      }
    }

    if (error || !license) {
      return NextResponse.json(
        { error: "Geçersiz lisans anahtarı. Lütfen Etsy siparişinizdeki kodu kontrol edin." },
        { status: 404 }
      );
    }

    if (license.is_used) {
      return NextResponse.json(
        {
          error: "Bu lisans anahtarı daha önce kullanılmış. Her lisans yalnızca 1 etkinlik için geçerlidir.",
          already_used: true,
          used_at: license.used_at,
        },
        { status: 409 }
      );
    }

    const packageConfig = getPackageConfig(license.package_type as PackageType);

    return NextResponse.json({
      valid: true,
      license: {
        id: license.id,
        license_key: license.license_key,
        package_type: license.package_type,
        is_used: false,
      },
      package: packageConfig,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Lisans doğrulama hatası.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
