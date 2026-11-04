"use client";

import { useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { EventItem } from "@/types";
import {
  Camera,
  Images,
  Share2,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";

interface DigitalCardClientProps {
  event: Omit<EventItem, "admin_password">;
}

export default function DigitalCardClient({ event }: DigitalCardClientProps) {
  const [origin] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : ""
  );
  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const eventUrl = `${origin || "https://etsy-event-photo-saas-production.up.railway.app"}/e/${event.slug}`;
  const cardUrl = `${origin || "https://etsy-event-photo-saas-production.up.railway.app"}/e/${event.slug}/card`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(cardUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleWhatsAppShare = () => {
    const text = `📸 ${event.title} canlı fotoğraf albümüne siz de fotoğraflarınızı yükleyin!\n\nLinke tıklayarak hemen fotoğraf yükleyebilirsiniz:\n${eventUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
  };

  const isCorporate = event.package_type === "corporate";
  const theme = event.theme_settings;

  // Temel renk ve stil ayarları
  const primaryColor = theme?.primaryColor || (isCorporate ? "#09090b" : "#c49a6c");
  const textColor = theme?.textColor || "#18181b";
  const bgColor = theme?.backgroundColor || (isCorporate ? "#ffffff" : "#faf8f5");
  const welcomeMsg =
    theme?.welcomeMessage ||
    (isCorporate
      ? "Etkinlik anlarınızı ve sunum karelerinizi anında paylaşın."
      : "En özel anlarımızı sizin gözünüzden görmek istiyoruz!");

  return (
    <div
      style={{ backgroundColor: bgColor }}
      className="min-h-screen flex flex-col justify-between text-zinc-900 selection:bg-zinc-900 selection:text-white"
    >
      {/* Üst Bar */}
      <header className="w-full border-b border-black/5 bg-white/70 backdrop-blur-md sticky top-0 z-30 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            {isCorporate ? "Kurumsal Dijital Kart" : "Dijital Masa Kartı"}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-all text-xs flex items-center gap-1 cursor-pointer"
              title="Kart Bağlantısını Kopyala"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-[11px] text-emerald-600 font-semibold">Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-medium">Paylaş</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Ana Kart Gövdesi (Mobil Öncelikli Dikey Kart) */}
      <main className="flex-1 max-w-md w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
        <div className="relative rounded-3xl bg-white border border-black/10 shadow-xl p-6 sm:p-8 text-center space-y-6 overflow-hidden">
          {/* Arka plan dekoratif yumuşak ışıma (kurumsal hariç) */}
          {!isCorporate && (
            <div
              className="absolute -top-16 -right-16 w-40 h-40 rounded-full blur-3xl opacity-30 pointer-events-none"
              style={{ backgroundColor: primaryColor }}
            />
          )}

          {/* Rozet */}
          <div>
            <span
              style={{
                color: isCorporate ? "#09090b" : primaryColor,
                borderColor: `${primaryColor}30`,
              }}
              className="inline-block px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest border bg-zinc-50"
            >
              {isCorporate ? "RESMİ ETKİNLİK ALBÜMÜ" : "DİJİTAL MASA KARTI"}
            </span>
          </div>

          {/* Başlık & Açıklama */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
              {event.title}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-xs mx-auto">
              {welcomeMsg}
            </p>
          </div>

          {/* QR Kod Alanı (Tıklanabilir Büyütme) */}
          <div className="flex flex-col items-center justify-center space-y-2">
            <div
              onClick={() => setShowQrModal(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setShowQrModal(true);
              }}
              className="p-4 rounded-2xl bg-white border-2 border-zinc-200 shadow-lg hover:shadow-xl transition-all hover:scale-105 cursor-pointer relative group"
              title="Büyütmek için tıklayın"
            >
              <QRCodeSVG
                value={eventUrl}
                size={160}
                level="H"
                fgColor="#09090b"
                bgColor="#ffffff"
                includeMargin={false}
              />
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 rounded-2xl flex items-center justify-center transition-all">
                <span className="px-2 py-1 rounded-md bg-zinc-900 text-white text-[10px] font-bold shadow-md">
                  Büyüt
                </span>
              </div>
            </div>

            <p className="text-[11px] text-zinc-400 font-medium">
              Yanınızdaki misafirler bu kodu telefonlarıyla okutabilir
            </p>
          </div>

          {/* Hızlı Yönergeler */}
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-zinc-100 text-center">
            <div className="space-y-1">
              <span className="inline-flex h-5 w-5 rounded-full bg-zinc-100 text-zinc-900 text-[10px] font-bold items-center justify-center">
                1
              </span>
              <p className="text-[10px] font-medium text-zinc-600 leading-tight">
                Butona Dokun
              </p>
            </div>
            <div className="space-y-1">
              <span className="inline-flex h-5 w-5 rounded-full bg-zinc-100 text-zinc-900 text-[10px] font-bold items-center justify-center">
                2
              </span>
              <p className="text-[10px] font-medium text-zinc-600 leading-tight">
                Galerini Seç
              </p>
            </div>
            <div className="space-y-1">
              <span className="inline-flex h-5 w-5 rounded-full bg-zinc-100 text-zinc-900 text-[10px] font-bold items-center justify-center">
                3
              </span>
              <p className="text-[10px] font-medium text-zinc-600 leading-tight">
                Anında Yükle
              </p>
            </div>
          </div>

          {/* BÜYÜK CTA BUTONLARI */}
          <div className="space-y-2.5 pt-1">
            <Link
              href={`/e/${event.slug}`}
              className="w-full py-3.5 px-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98]"
            >
              <Camera className="h-4 w-4 text-amber-400" />
              <span>Fotoğraf & Video Yükle</span>
              <ArrowRight className="h-4 w-4 ml-1 opacity-75" />
            </Link>

            <Link
              href={`/e/${event.slug}`}
              className="w-full py-2.5 px-4 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
            >
              <Images className="h-3.5 w-3.5 text-zinc-500" />
              <span>Tüm Fotoğrafları Gör</span>
            </Link>
          </div>

          {/* Paylaşım Butonu */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="w-full py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs flex items-center justify-center gap-1.5 border border-emerald-200 transition-all cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>WhatsApp İle Arkadaşına Gönder</span>
            </button>
          </div>
        </div>
      </main>

      {/* Alt Bilgi */}
      <footer className="w-full py-4 text-center text-xs text-zinc-400 border-t border-black/5">
        <p>Uygulama indirmeye gerek yoktur • Tüm telefonlarla uyumludur</p>
      </footer>

      {/* QR Kod Tam Ekran Modalı */}
      {showQrModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowQrModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="p-8 rounded-3xl bg-white max-w-sm w-full text-center space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
          >
            <h3 className="text-base font-bold text-zinc-900">{event.title}</h3>
            <div className="p-4 rounded-2xl bg-white border-2 border-zinc-200 inline-block">
              <QRCodeSVG
                value={eventUrl}
                size={220}
                level="H"
                fgColor="#09090b"
                bgColor="#ffffff"
                includeMargin={false}
              />
            </div>
            <p className="text-xs text-zinc-500">
              Kameranızla okutarak canlı albüme doğrudan erişebilirsiniz.
            </p>
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer"
            >
              Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
