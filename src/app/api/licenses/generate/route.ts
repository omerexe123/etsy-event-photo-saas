import { NextResponse } from "next/server";
import { generateBulkLicensesSqlite } from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { PackageType } from "@/types";
import crypto from "node:crypto";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const packageType: PackageType = body.package_type || "wedding";

    const validPackages: PackageType[] = [
      "starter",
      "newyear",
      "wedding",
      "corporate",
      "mega_bundle",
    ];

    if (!validPackages.includes(packageType)) {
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
    const prefixMap: Record<string, string> = {
      starter: "START",
      newyear: "NY",
      wedding: "WED",
      corporate: "CORP",
      mega_bundle: "MEGA",
      wedding_starter: "WED-START",
      wedding_plus: "WED-PLUS",
      wedding_pro: "WED-PRO",
      newyear_starter: "NY-START",
      newyear_plus: "NY-PLUS",
      newyear_pro: "NY-PRO",
      party_starter: "PARTY-START",
      party_plus: "PARTY-PLUS",
      party_pro: "PARTY-PRO",
      corporate_starter: "CORP-START",
      corporate_plus: "CORP-PLUS",
      corporate_pro: "CORP-PRO",
    };

    const prefix = prefixMap[packageType] || "ETSY";
    const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    const license_key = `${prefix}-${new Date().getFullYear().toString().substring(2)}${randomSuffix}`;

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
