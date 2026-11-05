import { NextResponse } from "next/server";
import { getLicenseByKeySqlite, upsertLicenseFromEtsySqlite } from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { PackageType, EventCategory, PackageTier } from "@/types";
import { buildCompoundPackageId, generateLicenseKeyForPackage } from "@/utils/packages";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(request: Request) {
  try {
    // 1. Webhook Güvenlik Doğrulaması (Zapier / Etsy Secret)
    const url = new URL(request.url);
    const querySecret = url.searchParams.get("secret");
    const authHeader = request.headers.get("authorization");
    const bearerSecret = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : null;
    const expectedSecret = process.env.ETSY_WEBHOOK_SECRET || "etsy_secret_2026";

    if (querySecret !== expectedSecret && bearerSecret !== expectedSecret) {
      return NextResponse.json(
        { error: "Yetkisiz erişim. Geçersiz webhook anahtarı." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));

    // Zapier / Etsy Payload Okuma
    // order_id / receipt_id / transaction_id
    const orderIdRaw = body.order_id || body.receipt_id || body.receipt_number || body.orderId || body.id;
    if (!orderIdRaw) {
      return NextResponse.json(
        { error: "Sipariş numarası (order_id) bulunamadı." },
        { status: 400 }
      );
    }

    const orderId = String(orderIdRaw).trim().toUpperCase();

    // 1. Paket ve Etkinlik Türü Çift Boyutlu Eşleme
    const explicitPkg = body.package_type || body.package || body.pkg;
    const listingTitle = (body.listing_title || body.title || "").toLowerCase();
    const variationTitle = (body.variation_title || body.variation || body.tier || "").toLowerCase();

    let category: EventCategory = "wedding";
    if (listingTitle.includes("yılbaşı") || listingTitle.includes("new year")) {
      category = "newyear";
    } else if (listingTitle.includes("doğum günü") || listingTitle.includes("birthday") || listingTitle.includes("parti") || listingTitle.includes("party")) {
      category = "party";
    } else if (listingTitle.includes("kurumsal") || listingTitle.includes("corporate") || listingTitle.includes("zirve")) {
      category = "corporate";
    } else if (listingTitle.includes("mega") || listingTitle.includes("bundle")) {
      category = "mega_bundle";
    } else {
      category = "wedding";
    }

    let tier: PackageTier = "starter"; // Etsy'deki taban başlangıç varyasyonu
    const combinedText = `${listingTitle} ${variationTitle}`;
    if (combinedText.includes("pro") || combinedText.includes("vip") || combinedText.includes("sınırsız") || combinedText.includes("unlimited")) {
      tier = "pro";
    } else if (combinedText.includes("plus") || combinedText.includes("standart") || combinedText.includes("250")) {
      tier = "plus";
    } else if (combinedText.includes("starter") || combinedText.includes("başlangıç") || combinedText.includes("50")) {
      tier = "starter";
    }

    let packageType: PackageType = explicitPkg || buildCompoundPackageId(category, tier);
    const licenseKey = generateLicenseKeyForPackage(packageType, orderId);

    // 2. SQLITE MODU
    if (useSqlite) {
      const result = upsertLicenseFromEtsySqlite(licenseKey, packageType);

      if (result.is_existing) {
        return NextResponse.json({
          success: true,
          message: "Bu sipariş numarası veritabanında zaten kayıtlı.",
          license: {
            license_key: result.license_key,
            is_used: result.is_used,
            package_type: packageType,
          },
        });
      }

      return NextResponse.json({
        success: true,
        message: "Etsy siparişi başarıyla lisans olarak kaydedildi.",
        license: {
          id: result.id,
          license_key: result.license_key,
          package_type: packageType,
          is_used: false,
        },
      });
    }

    // 3. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json({ error: "Supabase yapılandırması eksik." }, { status: 500 });
    }

    const supabase = createServerSupabaseClient();
    const { data: existingSupabase } = await supabase
      .from("licenses")
      .select("id, license_key, is_used, package_type")
      .in("license_key", [licenseKey, orderId])
      .maybeSingle();

    if (existingSupabase) {
      return NextResponse.json({
        success: true,
        message: "Bu sipariş numarası zaten kayıtlı.",
        license: existingSupabase,
      });
    }

    const { data: inserted, error: insertError } = await supabase
      .from("licenses")
      .insert({
        license_key: licenseKey,
        package_type: packageType,
        is_used: false,
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Etsy siparişi başarıyla lisans olarak kaydedildi.",
      license: inserted,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Webhook sunucu hatası";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
