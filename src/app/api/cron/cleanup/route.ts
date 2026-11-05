import { NextRequest, NextResponse } from "next/server";
import { cleanupExpiredPhotosSqlite } from "@/utils/db/sqlite";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { deleteEventPhoto } from "@/utils/storage";

const useSqlite = process.env.USE_SQLITE === "true";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const hoursParam = searchParams.get("hours");
    const hours = hoursParam ? parseInt(hoursParam, 10) : 72;

    // 1. SQLITE MODU
    if (useSqlite) {
      const result = cleanupExpiredPhotosSqlite(hours);
      return NextResponse.json({
        success: true,
        mode: "sqlite",
        message: `${hours} saatlik otomatik imha motoru çalıştırıldı.`,
        result,
        timestamp: new Date().toISOString(),
      });
    }

    // 2. SUPABASE & R2 MODU
    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json(
        { error: "Supabase bağlantı bilgileri girilmemiş." },
        { status: 500 }
      );
    }

    const supabase = createServerSupabaseClient();
    const thresholdDate = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

    // Süresi dolan fotoğrafları bul
    const { data: expiredPhotos, error: fetchErr } = await supabase
      .from("photos")
      .select("id, image_url")
      .lt("created_at", thresholdDate);

    if (fetchErr) {
      return NextResponse.json({ error: fetchErr.message }, { status: 500 });
    }

    let deletedFiles = 0;
    const photoIdsToDelete: string[] = [];

    if (expiredPhotos && expiredPhotos.length > 0) {
      for (const p of expiredPhotos) {
        photoIdsToDelete.push(p.id);
        const fileRemoved = await deleteEventPhoto(p.image_url);
        if (fileRemoved) deletedFiles++;
      }

      // Veritabanından satırları sil
      await supabase
        .from("photos")
        .delete()
        .in("id", photoIdsToDelete);
    }

    return NextResponse.json({
      success: true,
      mode: "supabase",
      message: `${hours} saatlik otomatik imha motoru çalıştırıldı.`,
      result: {
        expiredPhotosFound: expiredPhotos?.length || 0,
        filesRemoved: deletedFiles,
        dbRecordsRemoved: photoIdsToDelete.length,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Cleanup error";
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
