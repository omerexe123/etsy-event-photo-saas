import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { getEventBySlugSqlite } from "@/utils/db/sqlite";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json(
        { error: "Şifre girilmedi." },
        { status: 400 }
      );
    }

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      if (event.admin_password !== password) {
        return NextResponse.json(
          { error: "Hatalı şifre girdiniz. Erişim engellendi." },
          { status: 401 }
        );
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { admin_password, ...safeEvent } = event;
      return NextResponse.json({
        success: true,
        event: safeEvent,
      });
    }

    // 2. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        { error: "Supabase bağlantı bilgileri girilmemiş." },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();
    const { data: event, error } = await supabase
      .from("events")
      .select("id, admin_password, title, slug, theme_settings, created_at")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !event) {
      return NextResponse.json(
        { error: "Etkinlik bulunamadı." },
        { status: 404 }
      );
    }

    if (event.admin_password !== password) {
      return NextResponse.json(
        { error: "Hatalı şifre girdiniz. Erişim engellendi." },
        { status: 401 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { admin_password, ...safeEvent } = event;

    return NextResponse.json({
      success: true,
      event: safeEvent,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
