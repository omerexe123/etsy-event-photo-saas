import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfiguredServer } from "@/utils/supabase/server";
import { getEventBySlugSqlite, getPhotosByEventIdSqlite } from "@/utils/db/sqlite";
import { ZipArchive } from "archiver";
import { PassThrough } from "node:stream";
import fs from "node:fs";
import path from "node:path";
import { PhotoItem } from "@/types";

const useSqlite = process.env.USE_SQLITE === "true";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const searchParams = request.nextUrl.searchParams;
    const password = searchParams.get("password");

    let eventTitle = "";
    let eventPassword = "";
    let photos: PhotoItem[] = [];

    // 1. SQLITE MODU
    if (useSqlite) {
      const event = getEventBySlugSqlite(slug);
      if (!event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }
      eventTitle = event.title;
      eventPassword = event.admin_password || "";
      photos = getPhotosByEventIdSqlite(event.id);
    } else {
      // 2. SUPABASE MODU
      if (!isSupabaseConfiguredServer()) {
        return NextResponse.json({ error: "Supabase bağlantısı eksik." }, { status: 500 });
      }

      const supabase = createServerSupabaseClient();
      const { data: event, error: eventErr } = await supabase
        .from("events")
        .select("id, title, admin_password")
        .eq("slug", slug)
        .maybeSingle();

      if (eventErr || !event) {
        return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
      }

      eventTitle = event.title;
      eventPassword = event.admin_password;

      const { data: fetchedPhotos } = await supabase
        .from("photos")
        .select("id, image_url, uploader_name, created_at, event_id")
        .eq("event_id", event.id)
        .order("created_at", { ascending: true });

      photos = (fetchedPhotos as PhotoItem[]) || [];
    }

    if (password && eventPassword !== password) {
      return NextResponse.json(
        { error: "Yetkisiz erişim! Yönetici şifresi geçersiz." },
        { status: 401 }
      );
    }

    if (!photos || photos.length === 0) {
      return NextResponse.json(
        { error: "İndirilecek fotoğraf bulunamadı." },
        { status: 400 }
      );
    }

    // Archiver ve PassThrough akışı oluştur
    const passthrough = new PassThrough();
    const archive = new ZipArchive({
      zlib: { level: 6 },
    });

    archive.pipe(passthrough);

    // Asenkron olarak fotoğrafları ekle
    (async () => {
      try {
        for (let i = 0; i < photos.length; i++) {
          const photo = photos[i];
          try {
            let buffer: Buffer | null = null;

            if (photo.image_url.startsWith("/uploads/")) {
              const localFilePath = path.join(process.cwd(), "public", photo.image_url);
              if (fs.existsSync(localFilePath)) {
                buffer = fs.readFileSync(localFilePath);
              }
            } else {
              const res = await fetch(photo.image_url);
              if (res.ok) {
                const arrayBuffer = await res.arrayBuffer();
                buffer = Buffer.from(arrayBuffer);
              }
            }

            if (buffer) {
              const uploader = photo.uploader_name
                ? `_${photo.uploader_name.replace(/[^a-zA-Z0-9]/g, "")}`
                : "";
              const dateStr = new Date(photo.created_at)
                .toISOString()
                .replace(/[:.]/g, "-");
              const extMatch = photo.image_url.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
              const ext = extMatch ? extMatch[1] : "jpg";
              const entryName = `foto_${i + 1}${uploader}_${dateStr}.${ext}`;

              archive.append(buffer, { name: entryName });
            }
          } catch (fetchErr) {
            console.error(`Fotoğraf eklenemedi: ${photo.image_url}`, fetchErr);
          }
        }
        await archive.finalize();
      } catch (err) {
        console.error("Archive oluşturma hatası:", err);
        archive.destroy(err as Error);
      }
    })();

    const webStream = new ReadableStream({
      start(controller) {
        passthrough.on("data", (chunk) => controller.enqueue(chunk));
        passthrough.on("end", () => controller.close());
        passthrough.on("error", (err) => controller.error(err));
      },
    });

    const safeFilename = encodeURIComponent(`${slug}-fotograflar.zip`);

    return new Response(webStream, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${safeFilename}"; filename*=UTF-8''${safeFilename}`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
