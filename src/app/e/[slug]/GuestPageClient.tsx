"use client";

import { useState, useEffect } from "react";
import { EventItem, PhotoItem } from "@/types";
import PhotoUploader from "@/components/PhotoUploader";
import LivePhotoGrid from "@/components/LivePhotoGrid";
import Link from "next/link";
import { Lock, Tv } from "lucide-react";
import { loadGoogleFontDynamic } from "@/utils/themePresets";
import { getPackageConfig } from "@/utils/packages";

interface GuestPageClientProps {
  event: EventItem;
}

export default function GuestPageClient({ event }: GuestPageClientProps) {
  const theme = event.theme_settings;
  const [newlyAddedPhotos, setNewlyAddedPhotos] = useState<PhotoItem[]>([]);

  useEffect(() => {
    if (theme?.fontFamily) {
      loadGoogleFontDynamic(theme.fontFamily);
    }
  }, [theme?.fontFamily]);

  const handlePhotoUploaded = (photo: PhotoItem) => {
    setNewlyAddedPhotos((prev) => [photo, ...prev]);
  };

  const isImageBg = theme.backgroundType === "image" && theme.backgroundImageUrl;
  const blurAmount = theme.backgroundBlur ?? 5;

  return (
    <div
      className="min-h-screen flex flex-col relative transition-colors duration-500 overflow-x-hidden selection:bg-white/20"
      style={{
        backgroundColor: theme.backgroundColor || "#080c16",
        color: theme.textColor || "#ffffff",
      }}
    >
      {/* Arka Plan Görseli Katmanı (Ayarlanabilir Blur & Pastel Uyumlu Saydamlık) */}
      {isImageBg && (
        <div
          className="fixed inset-0 z-0 bg-cover bg-center pointer-events-none transition-all duration-700"
          style={{ backgroundImage: `url(${theme.backgroundImageUrl})` }}
        >
          <div
            className="absolute inset-0 transition-all duration-300"
            style={{
              backgroundColor: theme.backgroundColor
                ? `${theme.backgroundColor}d5`
                : "rgba(244, 246, 243, 0.88)",
              backdropFilter: `blur(${blurAmount}px)`,
              WebkitBackdropFilter: `blur(${blurAmount}px)`,
            }}
          />
        </div>
      )}

      {/* İnce Minimal Üst Bar */}
      <header className="relative z-10 px-4 py-3 flex items-center justify-between max-w-4xl mx-auto w-full">
        <span
          className="text-xs font-semibold tracking-wider uppercase opacity-80"
          style={{ color: theme.textColor || "inherit" }}
        >
          {event.title}
        </span>
        <div className="flex items-center gap-1.5">
          {getPackageConfig(event.package_type).canLiveSlideshow && (
            <Link
              href={`/e/${event.slug}/slideshow`}
              className="p-1.5 rounded-lg transition-colors backdrop-blur-md"
              style={{
                backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}70` : "rgba(0,0,0,0.06)",
                color: theme.textColor || "inherit",
                border: `1px solid ${theme.tertiaryColor ? `${theme.tertiaryColor}99` : "rgba(0,0,0,0.12)"}`,
              }}
              title="Canlı Projeksiyon / Slayt Ekranı"
            >
              <Tv className="h-3.5 w-3.5" />
            </Link>
          )}
          <Link
            href={`/admin/${event.slug}`}
            className="p-1.5 rounded-lg transition-colors backdrop-blur-md"
            style={{
              backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}70` : "rgba(0,0,0,0.06)",
              color: theme.textColor || "inherit",
              border: `1px solid ${theme.tertiaryColor ? `${theme.tertiaryColor}99` : "rgba(0,0,0,0.12)"}`,
            }}
            title="Yönetici Girişi"
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Ana Gövde */}
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-6 sm:py-10 space-y-10 relative z-10">
        <PhotoUploader
          slug={event.slug}
          theme={theme}
          onUploaded={handlePhotoUploaded}
        />

        <div
          className="pt-4 border-t transition-colors duration-300"
          style={{
            borderColor: theme.secondaryColor ? `${theme.secondaryColor}40` : "rgba(0,0,0,0.1)",
          }}
        >
          <LivePhotoGrid
            eventId={event.id}
            slug={event.slug}
            initialPhotos={newlyAddedPhotos}
          />
        </div>
      </main>
    </div>
  );
}
