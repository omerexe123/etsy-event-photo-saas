import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import {
  getEventBySlugSqlite,
  updateEventSqlite,
  getPhotosCountSqlite,
} from "@/utils/db/sqlite";

const useSqlite = process.env.USE_SQLITE === "true";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }
      const count = getPhotosCountSqlite(event.id);
      return NextResponse.json({
        event: {
          ...event,
          photos_count: count,
        },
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
      .select("id, title, slug, package_type, license_id, theme_settings, created_at")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !event) {
      return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
    }

    const { count } = await supabase
      .from("photos")
      .select("*", { count: "exact", head: true })
      .eq("event_id", event.id);

    return NextResponse.json({
      event: {
        ...event,
        photos_count: count || 0,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();
    const { admin_password, theme_settings, title } = body;

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      if (event.admin_password !== admin_password) {
        return NextResponse.json(
          { error: "Geçersiz yönetici şifresi. Değişiklikler reddedildi." },
          { status: 401 }
        );
      }

      const updated = updateEventSqlite(slug, {
        title,
        theme_settings: theme_settings ? { ...event.theme_settings, ...theme_settings } : undefined,
      });

      return NextResponse.json({ event: updated });
    }

    // 2. SUPABASE MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        { error: "Supabase bağlantı bilgileri girilmemiş." },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();
    const { data: event, error: fetchErr } = await supabase
      .from("events")
      .select("id, admin_password, theme_settings")
      .eq("slug", slug)
      .maybeSingle();

    if (fetchErr || !event) {
      return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
    }

    if (event.admin_password !== admin_password) {
      return NextResponse.json(
        { error: "Geçersiz yönetici şifresi. Değişiklikler reddedildi." },
        { status: 401 }
      );
    }

    const updatePayload: Record<string, unknown> = {};
    if (theme_settings) {
      updatePayload.theme_settings = {
        ...event.theme_settings,
        ...theme_settings,
      };
    }
    if (title) {
      updatePayload.title = title;
    }

    const { data: updated, error: updateErr } = await supabase
      .from("events")
      .update(updatePayload)
      .eq("id", event.id)
      .select("id, title, slug, theme_settings, created_at")
      .single();

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    return NextResponse.json({ event: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
