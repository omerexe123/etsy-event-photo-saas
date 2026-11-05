import { NextRequest, NextResponse } from "next/server";
import {
  getLicenseByKeySqlite,
  createLicenseSqlite,
} from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import {
  getPackageConfig,
  buildCompoundPackageId,
  getEventCategory,
  getPackageTier,
} from "@/utils/packages";
import { PackageType, EventCategory, PackageTier } from "@/types";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { order_id, buyer_name } = body;

    if (!order_id || typeof order_id !== "string" || !order_id.trim()) {
      return NextResponse.json(
        { error: "Lütfen Etsy sipariş numaranızı giriniz." },
        { status: 400 }
      );
    }

    if (!buyer_name || typeof buyer_name !== "string" || !buyer_name.trim()) {
      return NextResponse.json(
        { error: "Lütfen siparişteki adınızı ve soyadınızı giriniz." },
        { status: 400 }
      );
    }

    // Sipariş numarasından temiz kod oluştur
    const digitsOnly = order_id.replace(/\D/g, "") || "123456";
    const shortCode = digitsOnly.length >= 6 ? digitsOnly.slice(-6) : digitsOnly.padStart(6, "0");

    // İki boyutlu paket tespiti (Etkinlik Türü x Paket Seviyesi)
    const eventCategory: EventCategory = body.event_category || (body.package_type ? getEventCategory(body.package_type) : "wedding");
    const packageTier: PackageTier = body.package_tier || (body.package_type ? getPackageTier(body.package_type) : "starter");
    const targetPackageType: PackageType = body.package_type || buildCompoundPackageId(eventCategory, packageTier);

    const prefixMap: Record<string, string> = {
      wedding: "WED",
      newyear: "NY",
      party: "PARTY",
      corporate: "CORP",
      mega_bundle: "MEGA",
    };
    const tierMap: Record<string, string> = {
      starter: "START",
      plus: "PLUS",
      pro: "PRO",
    };

    const prefix = prefixMap[eventCategory] || "WED";
    const tierCode = tierMap[packageTier] || "START";
    const generatedKey = `${prefix}-${tierCode}-${shortCode}-2026`;

    // 1. SQLITE MODU
    if (useSqlite) {
      let license = getLicenseByKeySqlite(generatedKey);

      if (!license) {
        license = createLicenseSqlite(generatedKey, targetPackageType);
      }

      if (license.is_used) {
        return NextResponse.json(
          {
            error:
              "Bu Etsy siparişine ait lisans anahtarı daha önce kullanılmış ve kurulumu tamamlanmıştır. Yönetim panelinizden giriş yapabilirsiniz.",
            already_used: true,
          },
          { status: 409 }
        );
      }

      const pkgConfig = getPackageConfig(license.package_type);

      return NextResponse.json({
        success: true,
        license_key: license.license_key,
        package_type: license.package_type,
        package: pkgConfig,
        buyer_name: buyer_name.trim(),
        custom_details: {
          eventName: buyer_name.trim(),
          eventDate: new Date().toLocaleDateString("tr-TR"),
        },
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

    // Veritabanında bu lisans var mı kontrol et
    const { data: existingLicense } = await supabase
      .from("licenses")
      .select("id, license_key, package_type, is_used")
      .eq("license_key", generatedKey)
      .maybeSingle();

    if (existingLicense) {
      if (existingLicense.is_used) {
        return NextResponse.json(
          {
            error:
              "Bu Etsy siparişine ait lisans anahtarı daha önce kullanılmış ve kurulumu tamamlanmıştır.",
            already_used: true,
          },
          { status: 409 }
        );
      }

      const pkgConfig = getPackageConfig(existingLicense.package_type);

      return NextResponse.json({
        success: true,
        license_key: existingLicense.license_key,
        package_type: existingLicense.package_type,
        package: pkgConfig,
        buyer_name: buyer_name.trim(),
        custom_details: {
          eventName: buyer_name.trim(),
          eventDate: new Date().toLocaleDateString("tr-TR"),
        },
      });
    }

    // Lisans henüz yoksa Supabase'e ekle
    const { data: newLicense, error: insertErr } = await supabase
      .from("licenses")
      .insert({
        license_key: generatedKey,
        package_type: targetPackageType,
        is_used: false,
      })
      .select()
      .single();

    if (insertErr) {
      return NextResponse.json(
        { error: `Lisans oluşturulamadı: ${insertErr.message}` },
        { status: 500 }
      );
    }

    const pkgConfig = getPackageConfig(newLicense.package_type);

    return NextResponse.json({
      success: true,
      license_key: newLicense.license_key,
      package_type: newLicense.package_type,
      package: pkgConfig,
      buyer_name: buyer_name.trim(),
      custom_details: {
        eventName: buyer_name.trim(),
        eventDate: new Date().toLocaleDateString("tr-TR"),
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Sipariş sorgulanırken hata oluştu.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
