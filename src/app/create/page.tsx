"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { slugify } from "@/utils/slugify";
import { PackageConfig, DEMO_LICENSES } from "@/utils/packages";
import {
  ArrowRight,
  Loader2,
  Calendar,
  Lock,
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Camera,
  Tv,
  Layers,
} from "lucide-react";

export default function CreateEventPage() {
  const router = useRouter();

  // Lisans Doğrulama State'leri
  const [licenseKey, setLicenseKey] = useState("");
  const [validatingLicense, setValidatingLicense] = useState(false);
  const [verifiedPackage, setVerifiedPackage] = useState<PackageConfig | null>(null);
  const [verifiedKey, setVerifiedKey] = useState<string | null>(null);
  const [licenseError, setLicenseError] = useState("");

  // Etkinlik Formu State'leri
  const [title, setTitle] = useState("");
  const [password, setPassword] = useState("");
  const [eventDate, setEventDate] = useState(
    new Date().toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  );
  const [extraNote, setExtraNote] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  // Lisans Doğrulama İşlemi
  const handleValidateLicense = async (keyToValidate?: string) => {
    const key = (keyToValidate || licenseKey).trim();
    if (!key) {
      setLicenseError("Lütfen Etsy siparişinizdeki lisans anahtarını girin.");
      return;
    }

    setValidatingLicense(true);
    setLicenseError("");

    try {
      const res = await fetch("/api/licenses/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ license_key: key }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Lisans anahtarı doğrulanamadı.");
      }

      setVerifiedPackage(data.package);
      setVerifiedKey(data.license.license_key);
      setLicenseKey(data.license.license_key);

      // Pakete uygun varsayılan başlık önerisi
      if (!title) {
        if (data.package.id === "wedding") {
          setTitle("Leyla & Can Düğünü");
        } else if (data.package.id === "newyear") {
          setTitle("2026 Yılbaşı Partisi");
        } else {
          setTitle("Büyük Kutlama Albümü");
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lisans doğrulama hatası.";
      setLicenseError(msg);
      setVerifiedPackage(null);
      setVerifiedKey(null);
    } finally {
      setValidatingLicense(false);
    }
  };

  // Etkinlik Oluşturma Gönderimi
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!verifiedKey) {
      setFormError("Öncelikle geçerli bir lisans anahtarı doğrulamalısınız.");
      return;
    }

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setFormError("Lütfen etkinlik adını girin.");
      return;
    }

    if (password.length < 4) {
      setFormError("Yönetici şifresi en az 4 karakter olmalıdır.");
      return;
    }

    const cleanSlug = `${slugify(cleanTitle)}-${Math.random().toString(36).substring(2, 6)}`;
    setCreating(true);

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          slug: cleanSlug,
          admin_password: password,
          license_key: verifiedKey,
          event_date: eventDate.trim(),
          extra_note: extraNote.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Etkinlik oluşturulamadı.");
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem(`admin_auth_${cleanSlug}`, password);
      }

      router.push(`/admin/${cleanSlug}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Bağlantı hatası.";
      setFormError(msg);
      setCreating(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-900">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-zinc-50/50">
        <div className="w-full max-w-xl space-y-6">
          {/* Başlık Alanı */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-700 mb-1">
              <ShieldCheck className="h-3.5 w-3.5 text-zinc-900" />
              <span>Etsy Müşteri Aktivasyonu</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
              Etkinliğinizi Başlatın
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-md mx-auto">
              Etsy siparişinizle gelen lisans anahtarınızı girin ve paketinize özel canlı albümünüzü kurun.
            </p>
          </div>

          {/* ADIM 1: LİSANS ANAHTARI DOĞRULAMA KARTI */}
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-amber-600" />
                <span>1. Etsy Lisans Anahtarı</span>
              </label>
              {verifiedPackage && (
                <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Doğrulandı
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: WED-2026-TEST"
                value={licenseKey}
                onChange={(e) => {
                  setLicenseKey(e.target.value);
                  if (verifiedKey && e.target.value.trim().toUpperCase() !== verifiedKey) {
                    setVerifiedPackage(null);
                    setVerifiedKey(null);
                  }
                }}
                disabled={validatingLicense}
                className="flex-1 rounded-2xl border border-zinc-200 px-4 py-3 text-sm font-mono uppercase tracking-wider text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-900"
              />
              <button
                type="button"
                onClick={() => handleValidateLicense()}
                disabled={validatingLicense || !licenseKey.trim()}
                className="px-5 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {validatingLicense ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span>Doğrula</span>
                )}
              </button>
            </div>

            {/* Hızlı Test Lisansları Butonları */}
            <div className="pt-1">
              <p className="text-[10px] font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">
                Hızlı Test İçin Örnek Lisanslar:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_LICENSES.map((demo) => (
                  <button
                    key={demo.key}
                    type="button"
                    onClick={() => {
                      setLicenseKey(demo.key);
                      handleValidateLicense(demo.key);
                    }}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors border border-zinc-200"
                  >
                    {demo.key} <span className="text-zinc-400">({demo.package})</span>
                  </button>
                ))}
              </div>
            </div>

            {licenseError && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{licenseError}</span>
              </div>
            )}

            {/* Doğrulanmış Paket Özellik Rozeti */}
            {verifiedPackage && (
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${verifiedPackage.badgeColor}`}>
                      {verifiedPackage.badge}
                    </span>
                    <span className="text-xs font-semibold text-zinc-900">
                      {verifiedPackage.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400">
                    Lisans: {verifiedKey}
                  </span>
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed">
                  {verifiedPackage.description}
                </p>

                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-zinc-600 font-medium">
                  <div className="flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{verifiedPackage.photoLimit ? `${verifiedPackage.photoLimit} Foto Limit` : "Sınırsız Fotoğraf"}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Tv className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{verifiedPackage.canLiveSlideshow ? "Canlı Projeksiyon ✓" : "Projeksiyon Yok"}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{verifiedPackage.canUploadCustomBg ? "Özel BG Yükleme ✓" : "Hazır Şablonlar"}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ADIM 2: ETKİNLİK FORMU (Sadece lisans doğrulandıktan sonra aktif) */}
          {verifiedPackage && (
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-xs space-y-5 animate-in fade-in slide-in-from-bottom-3 duration-300">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>2. Etkinlik Detayları</span>
              </label>

              {formError && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                {/* Etkinlik Adı */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Etkinlik Adı
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Leyla & Can Düğünü"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                {/* Etkinlik Tarihi */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                    <span>Etkinlik Tarihi</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Örn: 24 Ekim 2026"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                {/* Misafirlere Özel Not */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Misafirlere Özel Not veya Açıklama (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    placeholder="Örn: Fotoğraflarınızı gün boyunca buraya yükleyebilirsiniz!"
                    value={extraNote}
                    onChange={(e) => setExtraNote(e.target.value)}
                    className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                {/* Yönetici Şifresi */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5 flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-zinc-400" />
                    <span>Yönetici Şifreniz</span>
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Admin paneline giriş için şifre belirleyin"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Bu şifreyi unutmayın; fotoğrafları toplu ZIP indirmek ve tasarımı düzenlemek için kullanacaksınız.
                  </p>
                </div>

                {/* Gönder Butonu */}
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full py-4 rounded-2xl bg-zinc-900 text-sm font-bold text-white hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50 mt-2"
                >
                  {creating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Etkinliğiniz Hazırlanıyor...</span>
                    </>
                  ) : (
                    <>
                      <span>Canlı Albümü Başlat & Panele Geç</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
