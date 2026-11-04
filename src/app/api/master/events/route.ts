import { NextResponse } from "next/server";
import {
  getAllEventsMasterSqlite,
  deleteEventMasterSqlite,
  updateEventPackageMasterSqlite,
  getMasterStatsSqlite,
} from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { PackageType } from "@/types";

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
      const events = getAllEventsMasterSqlite();
      const stats = getMasterStatsSqlite();
      return NextResponse.json({ events, stats });
    }

    // Supabase modu
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json({ error: "Supabase yapılandırılmamış." }, { status: 500 });
    }

    const supabase = createServerSupabaseClient();
    const { data: events, error } = await supabase
      .from("events")
      .select("*, licenses(license_key), photos(count)")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ events: events || [], stats: null });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    if (!verifyMasterAuth(request)) {
      return NextResponse.json({ error: "Yetkisiz erişim!" }, { status: 401 });
    }

    const body = await request.json();
    const { slug, package_type } = body;

    if (!slug || !package_type) {
      return NextResponse.json({ error: "Eksik parametre!" }, { status: 400 });
    }

    if (useSqlite) {
      const success = updateEventPackageMasterSqlite(slug, package_type as PackageType);
      if (!success) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }
      return NextResponse.json({ success: true, package_type });
    }

    const supabase = createServerSupabaseClient();
    const { error } = await supabase
      .from("events")
      .update({ package_type })
      .eq("slug", slug);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, package_type });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    if (!verifyMasterAuth(request)) {
      return NextResponse.json({ error: "Yetkisiz erişim!" }, { status: 401 });
    }

    const body = await request.json();
    const { slug } = body;

    if (!slug) {
      return NextResponse.json({ error: "Slug parametresi gerekli." }, { status: 400 });
    }

    if (useSqlite) {
      const success = deleteEventMasterSqlite(slug);
      if (!success) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }
      return NextResponse.json({ success: true });
    }

    const supabase = createServerSupabaseClient();
    const { error } = await supabase.from("events").delete().eq("slug", slug);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
