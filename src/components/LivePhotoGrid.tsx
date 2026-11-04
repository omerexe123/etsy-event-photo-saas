"use client";

import { useState, useEffect } from "react";
import { PhotoItem } from "@/types";
import { supabase } from "@/utils/supabase/client";
import {
  Image as ImageIcon,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  Clock,
  User,
  Sparkles,
  ShieldAlert,
} from "lucide-react";

interface LivePhotoGridProps {
  eventId: string;
  slug: string;
  initialPhotos?: PhotoItem[];
}

export default function LivePhotoGrid({
  eventId,
  slug,
  initialPhotos = [],
}: LivePhotoGridProps) {
  const [photos, setPhotos] = useState<PhotoItem[]>(initialPhotos);
  const [loading, setLoading] = useState(initialPhotos.length === 0);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchPhotos = async () => {
      if (document.hidden) return; // Arka plandaki sekmeler sunucuya istek atmasın (Sıfır CPU & Bant Genişliği Tasarrufu)
      try {
        const res = await fetch(`/api/events/${slug}/photos`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.photos) {
            // Sadece onaylı fotoğrafları filtrele
            const approved = data.photos.filter((p: PhotoItem) => p.is_approved !== false);
            setPhotos(approved);
          }
        }
      } catch (err) {
        console.error("Fotoğraflar çekilemedi:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPhotos();

    // 8 saniyede bir akıllı polling (Sadece görünür sekmelerde)
    const interval = setInterval(fetchPhotos, 8000);

    // Supabase Realtime Kanalını Dinle (Supabase aktif olduğunda anlık yakalama)
    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      channel = supabase
        .channel(`live-photos-${eventId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "photos",
            filter: `event_id=eq.${eventId}`,
          },
          (payload) => {
            const newPhoto = payload.new as PhotoItem;
            // Onay bekleyen karantinadaki fotoğrafları canlı misafir panosuna basma
            if (newPhoto.is_approved === false) return;

            setPhotos((prev) => {
              if (prev.some((p) => p.id === newPhoto.id)) return prev;
              return [newPhoto, ...prev];
            });
          }
        )
        .subscribe();
    } catch {
      // Supabase realtime aktif değilse sessizce polling devam eder
    }

    return () => {
      isMounted = false;
      clearInterval(interval);
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [eventId, slug]);

  const activePhoto = activePhotoIndex !== null ? photos[activePhotoIndex] : null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activePhotoIndex !== null && activePhotoIndex > 0) {
      setActivePhotoIndex(activePhotoIndex - 1);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activePhotoIndex !== null && activePhotoIndex < photos.length - 1) {
      setActivePhotoIndex(activePhotoIndex + 1);
    }
  };

  const handleReportPhoto = async (photoId: string) => {
    if (!confirm("Bu fotoğrafın KVKK ve gizlilik gereği albümden kaldırılmasını ve moderatör incelemesine alınmasını onaylıyor musunuz?")) {
      return;
    }
    try {
      await fetch(`/api/events/${slug}/photos/${photoId}/report`, { method: "POST" });
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      setActivePhotoIndex(null);
      alert("Fotoğraf canlı akıştan kaldırıldı ve organizatör incelemesine gönderildi.");
    } catch {
      alert("İşlem sırasında bir hata oluştu.");
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Üst Başlık ve İstatistik */}
      <div className="flex items-center justify-between border-b border-current/10 pb-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight opacity-90">
            Canlı Galeri
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs opacity-75 font-medium">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          <span>{photos.length} Anı Paylaşıldı</span>
        </div>
      </div>

      {/* Yükleniyor İskeleti */}
      {loading && photos.length === 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="aspect-square rounded-2xl bg-black/5 animate-pulse border border-black/5"
            />
          ))}
        </div>
      )}

      {/* Boş Durum */}
      {!loading && photos.length === 0 && (
        <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-current/15 bg-white/30 backdrop-blur-sm">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-black/5 flex items-center justify-center mb-4">
            <ImageIcon className="h-8 w-8 opacity-40" />
          </div>
          <h4 className="text-base sm:text-lg font-bold opacity-90">
            Henüz fotoğraf yüklenmedi
          </h4>
          <p className="text-xs sm:text-sm opacity-60 mt-1 max-w-sm mx-auto">
            İlk kareyi siz paylaşın ve bu özel günün canlı anı galerisini başlatın!
          </p>
        </div>
      )}

      {/* Fotoğraf Izgarası */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              onClick={() => setActivePhotoIndex(index)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-zinc-900 border border-white/10 cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.image_url}
                alt={photo.caption || "Etkinlik fotoğrafı"}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Alt Bilgi Gradyanı (Hover) */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-3 flex flex-col justify-end text-white">
                {photo.uploader_name && (
                  <p className="text-xs font-semibold flex items-center gap-1 truncate">
                    <User className="h-3 w-3 text-indigo-400 shrink-0" />
                    <span>{photo.uploader_name}</span>
                  </p>
                )}
                {photo.caption && (
                  <p className="text-[11px] text-zinc-300 line-clamp-1 mt-0.5">
                    {photo.caption}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-6"
          onClick={() => setActivePhotoIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActivePhotoIndex(null)}
            className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>

          {activePhotoIndex !== null && activePhotoIndex > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all active:scale-95"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {activePhotoIndex !== null && activePhotoIndex < photos.length - 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all active:scale-95"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          <div
            className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.image_url}
              alt={activePhoto.caption || "Tam Ekran Fotoğraf"}
              className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
            />

            <div className="w-full mt-4 flex items-center justify-between text-white bg-zinc-900/80 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <div className="space-y-0.5 max-w-[70%]">
                <div className="flex items-center gap-2">
                  {activePhoto.uploader_name ? (
                    <span className="font-semibold text-sm flex items-center gap-1.5">
                      <User className="h-4 w-4 text-indigo-400" />
                      {activePhoto.uploader_name}
                    </span>
                  ) : (
                    <span className="font-semibold text-sm text-zinc-300">Misafir</span>
                  )}
                  <span className="text-zinc-500">•</span>
                  <span className="text-xs text-zinc-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(activePhoto.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                {activePhoto.caption && (
                  <p className="text-xs text-zinc-300 leading-relaxed truncate">
                    &ldquo;{activePhoto.caption}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleReportPhoto(activePhoto.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 px-3 py-2 text-xs font-semibold hover:bg-rose-500/30 transition-colors cursor-pointer"
                  title="KVKK / Gizlilik gereği fotoğrafın kaldırılmasını talep et"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                  <span>Kaldır / Bildir</span>
                </button>

                <a
                  href={activePhoto.image_url}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Orijinali İndir</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
