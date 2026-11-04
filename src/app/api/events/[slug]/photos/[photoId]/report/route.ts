import { NextResponse } from "next/server";
import { getEventBySlugSqlite, reportPhotoSqlite } from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";

const useSqlite = process.env.USE_SQLITE === "true";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string; photoId: string }> }
) {
  try {
    const { slug, photoId } = await params;

    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      // KVKK Takedown: Fotoğrafı canlı akıştan derhal kaldır ve karantinaya al
      reportPhotoSqlite(photoId, event.id);

      return NextResponse.json({ success: true, message: "Fotoğraf şikayet edildi ve yayından kaldırıldı." });
    }

    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json({ error: "Veritabanı yapılandırılmamış." }, { status: 500 });
    }

    const supabase = createServerSupabaseClient();
    const { error } = await supabase
      .from("photos")
      .update({ is_approved: false, is_flagged: true })
      .eq("id", photoId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Fotoğraf şikayet edildi ve yayından kaldırıldı." });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
