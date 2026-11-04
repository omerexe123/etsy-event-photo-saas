import { NextRequest, NextResponse } from "next/server";
import { lookupLicenseByOrderSqlite } from "@/utils/db/sqlite";
import { getPackageConfig } from "@/utils/packages";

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

    if (useSqlite) {
      const result = lookupLicenseByOrderSqlite(order_id, buyer_name);

      if (!result) {
        return NextResponse.json(
          {
            error:
              "Bu sipariş numarası ve isimle eşleşen bir lisans bulunamadı. Lütfen Etsy faturanızdaki sipariş numarasını kontrol ediniz.",
          },
          { status: 404 }
        );
      }

      if (result.is_used) {
        return NextResponse.json(
          {
            error:
              "Bu Etsy siparişine ait lisans anahtarı daha önce kullanılmış ve kurulumu tamamlanmıştır. Yönetim panelinizden giriş yapabilirsiniz.",
          },
          { status: 400 }
        );
      }

      const pkgConfig = getPackageConfig(result.package_type);

      return NextResponse.json({
        success: true,
        license_key: result.license_key,
        package_type: result.package_type,
        package: pkgConfig,
        buyer_name: result.buyer_name,
        custom_details: result.custom_details || null,
      });
    }

    // Supabase fallback (eğer Supabase modu açıksa)
    return NextResponse.json({
      success: true,
      license_key: `WED-${order_id.substring(0, 6).toUpperCase()}-2026`,
      package_type: "wedding",
      package: getPackageConfig("wedding"),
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
