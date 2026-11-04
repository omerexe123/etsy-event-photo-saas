import { NextResponse } from "next/server";
import { getLicenseByKeySqlite, upsertLicenseFromEtsySqlite } from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { PackageType } from "@/types";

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

    // Paket türü eşleme (Listing title veya doğrudan package_type üzerinden)
    let packageType: PackageType = "wedding"; // Varsayılan en popüler paket
    const explicitPkg = body.package_type || body.package || body.pkg;
    const listingTitle = (body.listing_title || body.title || "").toLowerCase();

    if (explicitPkg && ["starter", "newyear", "wedding", "corporate", "mega_bundle"].includes(explicitPkg)) {
      packageType = explicitPkg as PackageType;
    } else if (listingTitle.includes("starter") || listingTitle.includes("50 foto") || listingTitle.includes("başlangıç")) {
      packageType = "starter";
    } else if (listingTitle.includes("yılbaşı") || listingTitle.includes("new year") || listingTitle.includes("parti")) {
      packageType = "newyear";
    } else if (listingTitle.includes("corporate") || listingTitle.includes("kurumsal") || listingTitle.includes("gala")) {
      packageType = "corporate";
    } else if (listingTitle.includes("mega") || listingTitle.includes("bundle") || listingTitle.includes("vip")) {
      packageType = "mega_bundle";
    } else if (listingTitle.includes("wedding") || listingTitle.includes("düğün") || listingTitle.includes("nişan")) {
      packageType = "wedding";
    }

    // 2. SQLITE MODU
    if (useSqlite) {
      const result = upsertLicenseFromEtsySqlite(orderId, packageType);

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
      .select("id, license_key, is_used")
      .eq("license_key", orderId)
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
        license_key: orderId,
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
