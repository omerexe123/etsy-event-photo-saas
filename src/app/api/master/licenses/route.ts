import { NextResponse } from "next/server";
import { getAllLicensesMasterSqlite, generateBulkLicensesSqlite } from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { PackageType } from "@/types";
import crypto from "node:crypto";

const useSqlite = process.env.USE_SQLITE === "true";

function verifyMasterAuth(request: Request): boolean {
  const correctPassword = process.env.MASTER_ADMIN_PASSWORD || "admin2026";
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7) === correctPassword;
  }
  const url = new URL(request.url);
  const queryPass = url.searchParams.get("key");
  return queryPass === correctPassword;
}

export async function GET(request: Request) {
  try {
    if (!verifyMasterAuth(request)) {
      return NextResponse.json({ error: "Yetkisiz erişim!" }, { status: 401 });
    }

    if (useSqlite) {
      const licenses = getAllLicensesMasterSqlite();
      return NextResponse.json({ licenses });
    }

    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json({ error: "Supabase yapılandırılmamış." }, { status: 500 });
    }

    const supabase = createServerSupabaseClient();
    const { data: licenses, error } = await supabase
      .from("licenses")
      .select("*, events(slug, title)")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ licenses: licenses || [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!verifyMasterAuth(request)) {
      return NextResponse.json({ error: "Yetkisiz erişim!" }, { status: 401 });
    }

    const body = await request.json();
    const { package_type, count = 1 } = body;

    const validPackages: PackageType[] = ["starter", "newyear", "wedding", "corporate", "mega_bundle"];
    if (!package_type || !validPackages.includes(package_type)) {
      return NextResponse.json({ error: "Geçersiz paket türü!" }, { status: 400 });
    }

    const safeCount = Math.min(Math.max(1, parseInt(count, 10) || 1), 50);

    if (useSqlite) {
      const generated = generateBulkLicensesSqlite(package_type, safeCount);
      return NextResponse.json({ success: true, count: generated.length, licenses: generated });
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
    const prefix = prefixMap[package_type as PackageType] || "KEY";

    const toInsert = Array.from({ length: safeCount }).map(() => ({
      license_key: `${prefix}-${crypto.randomBytes(3).toString("hex").toUpperCase()}-2026`,
      package_type,
      is_used: false,
    }));

    const { data, error } = await supabase.from("licenses").insert(toInsert).select();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, count: data?.length || 0, licenses: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
