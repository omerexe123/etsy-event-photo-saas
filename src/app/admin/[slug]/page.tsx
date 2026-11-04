"use client";

import { useState, useEffect, use } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QrCodeCard from "@/components/QrCodeCard";
import ThemeCustomizer from "@/components/ThemeCustomizer";
import AdminGallery from "@/components/AdminGallery";
import TableCardStudio from "@/components/TableCardStudio";
import { EventItem, ThemeSettings } from "@/types";
import { getPackageConfig } from "@/utils/packages";
import {
  Lock,
  Palette,
  QrCode,
  ExternalLink,
  LogOut,
  AlertCircle,
  Loader2,
  Download,
  Tv,
  Sparkles,
  Smartphone,
} from "lucide-react";

interface AdminPageProps {
  params: Promise<{ slug: string }>;
}

export default function AdminPage({ params }: AdminPageProps) {
  const { slug } = use(params);

  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [authError, setAuthError] = useState("");
  const [event, setEvent] = useState<EventItem | null>(null);

  const [activeTab, setActiveTab] = useState<
    "customization" | "qr_photos" | "card_studio"
  >("customization");

  useEffect(() => {
    const cachedPassword = sessionStorage.getItem(`admin_auth_${slug}`);
    if (cachedPassword) {
      verifyPassword(cachedPassword);
    } else {
      setAuthChecking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const verifyPassword = async (passToVerify: string) => {
    setVerifying(true);
    setAuthError("");
    try {
      const res = await fetch(`/api/events/${slug}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passToVerify }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Şifre doğrulanamadı.");
      }

      setEvent(data.event);
      setPassword(passToVerify);
      setIsAuthenticated(true);
      sessionStorage.setItem(`admin_auth_${slug}`, passToVerify);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Şifre doğrulanamadı.";
      setAuthError(msg);
      sessionStorage.removeItem(`admin_auth_${slug}`);
      setIsAuthenticated(false);
    } finally {
      setVerifying(false);
      setAuthChecking(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    verifyPassword(password.trim());
  };

  const handleLogout = () => {
    sessionStorage.removeItem(`admin_auth_${slug}`);
    setIsAuthenticated(false);
    setPassword("");
  };

  const handleThemeSaved = (newTheme: ThemeSettings, newTitle: string) => {
    if (event) {
      setEvent({
        ...event,
        title: newTitle,
        theme_settings: newTheme,
      });
    }
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-zinc-900">
        <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
      </div>
    );
  }

  // 1. Şifre Giriş Ekranı
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-zinc-900">
        <Navbar />

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm space-y-4">
            <div className="text-center space-y-1">
              <div className="h-10 w-10 rounded-xl bg-zinc-100 flex items-center justify-center mx-auto text-zinc-700 mb-2">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-zinc-900">Yönetici Girişi</h2>
              <p className="text-xs text-zinc-500">Paneli yönetmek için şifrenizi girin</p>
            </div>

            {authError && (
              <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium text-center">
                {authError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-3">
              <input
                type="password"
                required
                placeholder="Şifreniz"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
              />

              <button
                type="submit"
                disabled={verifying}
                className="w-full py-2.5 rounded-xl bg-zinc-900 text-xs font-semibold text-white hover:bg-zinc-800 transition-all cursor-pointer"
              >
                {verifying ? "Giriş yapılıyor..." : "Giriş Yap"}
              </button>
            </form>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  const pkgConfig = getPackageConfig(event?.package_type);

  // 2. Yönetici Paneli
  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-900">
      <Navbar />

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Üst Başlık & Hızlı Butonlar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">
                {event?.title}
              </h1>
              {event && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${pkgConfig.badgeColor}`}>
                    {pkgConfig.badge}
                  </span>
                  {pkgConfig.photoLimit !== null && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200">
                      Kota: {pkgConfig.photoLimit} Fotoğraf
                    </span>
                  )}
                </div>
              )}
            </div>
            <p className="text-xs text-zinc-400 font-mono">/e/{slug}</p>
          </div>

          <div className="flex items-center gap-2">
            {pkgConfig.canLiveSlideshow && (
              <a
                href={`/e/${slug}/slideshow`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-zinc-800 transition-all shadow-xs"
                title="Düğün / Parti Projeksiyon Ekranını Başlat"
              >
                <Tv className="h-3.5 w-3.5 text-amber-400" />
                <span>Canlı Projeksiyon</span>
              </a>
            )}

            <a
              href={`/e/${slug}/card`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              title="Misafirler İçin Dijital Masa Kartı"
            >
              <Smartphone className="h-3.5 w-3.5 text-zinc-600" />
              <span>Dijital Kart</span>
            </a>

            <a
              href={`/e/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Misafir Sayfası</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-500 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Çıkış</span>
            </button>
          </div>
        </div>

        {/* Sekmeler */}
        <div className="flex items-center gap-2 border-b border-zinc-200 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("customization")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "customization"
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:text-black hover:bg-zinc-100"
            }`}
          >
            Tasarım & Tema
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("qr_photos")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "qr_photos"
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:text-black hover:bg-zinc-100"
            }`}
          >
            QR Kod & Fotoğraflar
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("card_studio")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "card_studio"
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:text-black hover:bg-zinc-100"
            }`}
          >
            Masa Kartı & Dijital Davetiye
          </button>
        </div>

        {/* Sekme 1: Tasarım */}
        {activeTab === "customization" && event && (
          <ThemeCustomizer
            slug={slug}
            adminPassword={password}
            initialTheme={event.theme_settings}
            initialTitle={event.title}
            packageType={event.package_type}
            onSaved={handleThemeSaved}
          />
        )}

        {/* Sekme 2: QR & Fotoğraflar */}
        {activeTab === "qr_photos" && event && (
          <div className="space-y-6">
            <QrCodeCard slug={slug} title={event.title} />
            <AdminGallery slug={slug} adminPassword={password} />
          </div>
        )}

        {/* Sekme 3: Masa Kartı & Dijital Davetiye Stüdyosu */}
        {activeTab === "card_studio" && event && (
          <TableCardStudio
            slug={slug}
            initialTitle={event.title}
            initialDate={new Date(event.created_at).toLocaleDateString("tr-TR")}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
