import { NextResponse } from "next/server";
import { generateBulkLicensesSqlite } from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { PackageType } from "@/types";
import { PACKAGES, generateLicenseKeyForPackage } from "@/utils/packages";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const packageType: PackageType = body.package_type || "wedding_pro";

    if (!PACKAGES[packageType]) {
      return NextResponse.json({ error: "Geçersiz paket türü." }, { status: 400 });
    }

    if (useSqlite) {
      const licenses = generateBulkLicensesSqlite(packageType, 1);
      const newLicense = licenses[0];
      return NextResponse.json({ success: true, license: newLicense });
    }

    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        { error: "Veritabanı yapılandırması bulunamadı." },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();
    const license_key = generateLicenseKeyForPackage(packageType);

    const { data, error } = await supabase
      .from("licenses")
      .insert({
        license_key,
        package_type: packageType,
        is_used: false,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, license: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
