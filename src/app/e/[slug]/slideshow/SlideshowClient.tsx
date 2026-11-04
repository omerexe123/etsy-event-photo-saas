"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { EventItem, PhotoItem } from "@/types";
import { getPackageConfig } from "@/utils/packages";
import { QRCodeCanvas } from "qrcode.react";
import {
  Play,
  Pause,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Lock,
  ArrowLeft,
  Image as ImageIcon,
} from "lucide-react";
import Link from "next/link";
import { loadGoogleFontDynamic } from "@/utils/themePresets";

interface SlideshowClientProps {
  event: EventItem;
}

export default function SlideshowClient({ event }: SlideshowClientProps) {
  const pkgConfig = getPackageConfig(event.package_type);
  const theme = event.theme_settings;

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [guestUrl, setGuestUrl] = useState("");

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Google Font dinamik yükleme
  useEffect(() => {
    if (theme?.fontFamily) {
      loadGoogleFontDynamic(theme.fontFamily);
    }
    if (typeof window !== "undefined") {
      setGuestUrl(`${window.location.origin}/e/${event.slug}`);
    }
  }, [theme?.fontFamily, event.slug]);

  // Fotoğrafları çekme
  const fetchPhotos = useCallback(async () => {
    try {
      const res = await fetch(`/api/events/${event.slug}/photos`);
      if (res.ok) {
        const data = await res.json();
        if (data.photos) {
          // Dev projeksiyon ekranına yalnızca onaylanmış güvenli fotoğrafları yansıt
          const approved = data.photos.filter((p: PhotoItem) => p.is_approved !== false);
          setPhotos(approved);
        }
      }
    } catch (e) {
      console.error("Fotoğraflar çekilemedi:", e);
    } finally {
      setLoading(false);
    }
  }, [event.slug]);

  useEffect(() => {
    fetchPhotos();
    // Her 7 saniyede bir yeni fotoğraf var mı diye arka planda kontrol et
    const interval = setInterval(fetchPhotos, 7000);
    return () => clearInterval(interval);
  }, [fetchPhotos]);

  // Otomatik slayt geçişi
  const nextSlide = useCallback(() => {
    if (photos.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  const prevSlide = useCallback(() => {
    if (photos.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  useEffect(() => {
    if (isPlaying && photos.length > 1) {
      timerRef.current = setTimeout(nextSlide, 5000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentIndex, photos.length, nextSlide]);

  // Klavye kısayolları
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (e.key === "ArrowRight") {
        nextSlide();
      } else if (e.key === "ArrowLeft") {
        prevSlide();
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Eğer paket bu özelliği desteklemiyorsa kilit ekranı göster
  if (!pkgConfig.canLiveSlideshow) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full p-8 rounded-3xl bg-zinc-900 border border-zinc-800 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center">
            <Lock className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold">Canlı Projeksiyon Modu Kilitli</h2>
            <p className="text-sm text-zinc-400">
              Bu etkinlik <span className="text-white font-semibold">{pkgConfig.name}</span> ile oluşturulmuştur.
              Canlı Projeksiyon & Slayt Modu yalnızca <strong>Düğün Paketi</strong> ve <strong>Mega Bundle</strong> lisanslarında aktiftir.
            </p>
          </div>
          <Link
            href={`/e/${event.slug}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-medium text-sm hover:bg-zinc-200 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Albüme Geri Dön</span>
          </Link>
        </div>
      </div>
    );
  }

  const currentPhoto = photos[currentIndex];

  return (
    <div className="relative min-h-screen w-full bg-black text-white overflow-hidden select-none flex items-center justify-center">
      {/* Arka Planda Yumuşak Blur Katmanı */}
      {currentPhoto && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 blur-3xl scale-110 pointer-events-none transition-all duration-1000"
          style={{ backgroundImage: `url(${currentPhoto.image_url})` }}
        />
      )}

      {/* Ana Fotoğraf Görünümü */}
      {loading ? (
        <div className="text-center space-y-3 relative z-10">
          <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto" />
          <p className="text-sm text-zinc-400">Canlı slayt hazırlanıyor...</p>
        </div>
      ) : photos.length === 0 ? (
        <div className="text-center space-y-4 relative z-10 max-w-md p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md">
          <ImageIcon className="h-12 w-12 text-zinc-500 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold">Henüz Fotoğraf Yüklenmedi</h3>
            <p className="text-xs text-zinc-400">
              Misafirler QR kodu okutup ilk fotoğrafı paylaştığı an dev ekranda otomatik başlayacaktır!
            </p>
          </div>
          {guestUrl && (
            <div className="p-4 bg-white rounded-2xl inline-block mx-auto shadow-2xl">
              <QRCodeCanvas value={guestUrl} size={150} level="M" />
            </div>
          )}
        </div>
      ) : (
        <div className="relative w-full h-screen flex items-center justify-center p-4 sm:p-12 z-10">
          {/* Slayt Görseli */}
          <div className="relative max-w-full max-h-[85vh] rounded-3xl overflow-hidden shadow-2xl transition-all duration-700 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={currentPhoto.id}
              src={currentPhoto.image_url}
              alt="Live slideshow"
              className="max-h-[85vh] max-w-full object-contain rounded-2xl shadow-2xl transition-opacity duration-700 animate-in fade-in"
            />

            {/* Fotoğraf Sahibi Bilgisi */}
            {currentPhoto.uploader_name && (
              <div className="absolute bottom-4 left-4 px-4 py-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-xs font-medium text-white/90">
                📸 {currentPhoto.uploader_name}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sol Üst: Etkinlik Başlığı & Font */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-3">
        <div className="px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10">
          <h1
            className="text-base sm:text-xl font-bold tracking-tight"
            style={{
              fontFamily: theme.fontFamily || "inherit",
              color: theme.textColor || "#ffffff",
            }}
          >
            {event.title}
          </h1>
          {theme.eventDate && (
            <p className="text-[10px] sm:text-xs text-white/60">{theme.eventDate}</p>
          )}
        </div>
      </div>

      {/* Sağ Alt: Canlı QR Kod Katmanı (Projeksiyondaki misafirlerin taraması için) */}
      {guestUrl && (
        <div className="absolute bottom-6 right-6 z-20 hidden sm:flex items-center gap-3 p-3 rounded-2xl bg-black/60 backdrop-blur-md border border-white/15 shadow-2xl">
          <div className="p-2 bg-white rounded-xl">
            <QRCodeCanvas value={guestUrl} size={70} level="M" />
          </div>
          <div className="text-left pr-2">
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
              <Sparkles className="h-3 w-3" />
              <span>Canlı Paylaş</span>
            </div>
            <p className="text-[10px] text-white/80 leading-tight">
              Fotoğraf yüklemek için<br />ekrandaki kodu tara
            </p>
          </div>
        </div>
      )}

      {/* Alt Kontrol Çubuğu (Hover ile veya ekranda hafif opak) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 text-white/80 opacity-40 hover:opacity-100 transition-opacity">
        <button
          onClick={prevSlide}
          className="p-2 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
          title="Önceki (Sol Ok)"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-2 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
          title={isPlaying ? "Durdur (Boşluk)" : "Oynat (Boşluk)"}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        <button
          onClick={nextSlide}
          className="p-2 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
          title="Sonraki (Sağ Ok)"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="h-4 w-[1px] bg-white/20 mx-1" />

        <span className="text-xs font-mono px-1">
          {photos.length > 0 ? `${currentIndex + 1}/${photos.length}` : "0/0"}
        </span>

        <button
          onClick={toggleFullscreen}
          className="p-2 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
          title="Tam Ekran (F)"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>

        <Link
          href={`/e/${event.slug}`}
          className="p-2 rounded-lg hover:bg-white/10 text-white transition-colors"
          title="Albüme Dön"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

