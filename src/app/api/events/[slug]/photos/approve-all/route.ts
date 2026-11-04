import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { getEventBySlugSqlite, approveAllPhotosSqlite } from "@/utils/db/sqlite";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();
    const { admin_password } = body;

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      if (event.admin_password !== admin_password) {
        return NextResponse.json(
          { error: "Yetkisiz işlem! Şifre geçersiz." },
          { status: 401 }
        );
      }

      const count = approveAllPhotosSqlite(event.id);
      return NextResponse.json({ success: true, count });
    }

    // 2. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        { error: "Supabase bağlantı bilgileri girilmemiş." },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();
    const { data: event, error: eventErr } = await supabase
      .from("events")
      .select("id, admin_password")
      .eq("slug", slug)
      .maybeSingle();

    if (eventErr || !event) {
      return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
    }

    if (event.admin_password !== admin_password) {
      return NextResponse.json(
        { error: "Yetkisiz işlem! Şifre geçersiz." },
        { status: 401 }
      );
    }

    const { error: updateErr } = await supabase
      .from("photos")
      .update({ is_approved: true })
      .eq("event_id", event.id)
      .eq("is_approved", false);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
