"use client";

import { useState, useEffect, useRef } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { slugify, cleanSimpleSlug } from "@/utils/slugify";
import {
  PackageConfig,
  DEMO_LICENSES,
  EVENT_CATEGORIES,
  PACKAGE_TIERS,
  isStarterTier,
  getEventCategory,
  getPackageTier,
} from "@/utils/packages";
import { ThemeSettings, PackageType, EventCategory, PackageTier } from "@/types";
import {
  PACKAGE_DEFAULT_THEMES,
  PACKAGE_CURATED_BACKGROUNDS,
  loadGoogleFontDynamic,
  POPULAR_GOOGLE_FONTS,
  EVENT_TEMPLATES,
  EventTemplate,
  getDefaultThemeForPackage,
  getCuratedBackgroundsForPackage,
} from "@/utils/themePresets";
import { QRCodeSVG } from "qrcode.react";
import confetti from "canvas-confetti";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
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
  Palette,
  ExternalLink,
  Copy,
  Check,
  Type,
  Clock,
  ChevronDown,
  ChevronUp,
  Upload,
  Sliders,
  ImageIcon,
  Layers,
} from "lucide-react";

export default function CreateEventPage() {
  // Aktif Adım: 1 = Lisans, 2 = Bilgiler, 3 = Tema & Tasarım, 4 = Tamamlandı
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // ADIM 1: Etsy Sipariş Doğrulama & Lisans Alma State'leri
  const [buyerName, setBuyerName] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [selectedEventCategory, setSelectedEventCategory] = useState<EventCategory>("wedding");
  const [selectedPackageTier, setSelectedPackageTier] = useState<PackageTier>("starter");
  const [isLookingUpOrder, setIsLookingUpOrder] = useState(false);
  const [retrievedLicenseKey, setRetrievedLicenseKey] = useState<string | null>(null);
  const [retrievedPackage, setRetrievedPackage] = useState<PackageConfig | null>(null);
  const [hasCopiedRetrievedKey, setHasCopiedRetrievedKey] = useState(false);
  const [showDirectKeyInput, setShowDirectKeyInput] = useState(false);

  // Doğrudan Lisans Doğrulama State'leri
  const [licenseKey, setLicenseKey] = useState("");
  const [validatingLicense, setValidatingLicense] = useState(false);
  const [verifiedPackage, setVerifiedPackage] = useState<PackageConfig | null>(null);
  const [verifiedKey, setVerifiedKey] = useState<string | null>(null);
  const [licenseError, setLicenseError] = useState("");

  // ADIM 2: Etkinlik Detay State'leri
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
  const [organizerKvkkConsent, setOrganizerKvkkConsent] = useState(false);
  const [showOrganizerKvkkDetails, setShowOrganizerKvkkDetails] = useState(false);
  const [copiedStep2AdminLink, setCopiedStep2AdminLink] = useState(false);
  const [formError, setFormError] = useState("");

  // ADIM 3: Canlı Tema & Renk Özelleştirme State'leri
  const [selectedTheme, setSelectedTheme] = useState<ThemeSettings>(PACKAGE_DEFAULT_THEMES.wedding);
  const [creating, setCreating] = useState(false);
  const [themeCategory, setThemeCategory] = useState<string>("Tümü");
  const [customFontInput, setCustomFontInput] = useState<string>("");
  const bgInputRef = useRef<HTMLInputElement>(null);

  const handleApplyTemplate = (tmpl: EventTemplate) => {
    loadGoogleFontDynamic(tmpl.fontFamily);
    setSelectedTheme((prev) => ({
      ...prev,
      templateId: tmpl.id,
      backgroundColor: tmpl.backgroundColor,
      primaryColor: tmpl.primaryColor,
      secondaryColor: tmpl.secondaryColor,
      tertiaryColor: tmpl.tertiaryColor,
      buttonColor: tmpl.buttonColor,
      buttonTextColor: tmpl.buttonTextColor,
      textColor: tmpl.textColor,
      accentColor: tmpl.accentColor,
      fontFamily: tmpl.fontFamily,
      backgroundType: "image",
      backgroundImageUrl: tmpl.backgroundImageUrl,
      backgroundBlur: tmpl.backgroundBlur,
      welcomeMessage: tmpl.welcomeMessage,
      extraNote: tmpl.extraNote || prev.extraNote,
    }));
  };

  const handleCustomFontSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFontInput.trim()) return;
    const fontName = customFontInput.trim();
    loadGoogleFontDynamic(fontName);
    setSelectedTheme((prev) => ({ ...prev, fontFamily: fontName }));
    setCustomFontInput("");
  };

  const handleCustomBgFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Lütfen geçerli bir resim dosyası seçin.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setSelectedTheme((prev) => ({
        ...prev,
        backgroundType: "image",
        backgroundImageUrl: result,
      }));
    };
    reader.readAsDataURL(file);
  };

  // ADIM 4: Oluşturulan Etkinlik Bilgileri
  const [createdSlug, setCreatedSlug] = useState("");
  const [origin, setOrigin] = useState("");
  const [copiedGuestLink, setCopiedGuestLink] = useState(false);
  const [copiedAdminLink, setCopiedAdminLink] = useState(false);
  const [copiedSlideshowLink, setCopiedSlideshowLink] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
      const urlParams = new URLSearchParams(window.location.search);
      const urlKey = urlParams.get("key");
      if (urlKey) {
        const cleanKey = urlKey.trim().toUpperCase();
        setLicenseKey(cleanKey);
        setShowDirectKeyInput(true);
        handleValidateLicense(cleanKey);
      }
    }
  }, []);

  // Etsy Siparişi Sorgulama & Lisans Getirme
  const handleLookupOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!buyerName.trim()) {
      setLicenseError("Lütfen Etsy siparişinizdeki adınızı ve soyadınızı giriniz.");
      return;
    }
    if (!orderNumber.trim()) {
      setLicenseError("Lütfen Etsy sipariş numaranızı giriniz.");
      return;
    }

    setIsLookingUpOrder(true);
    setLicenseError("");

    try {
      const res = await fetch("/api/licenses/lookup-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: orderNumber.trim(),
          buyer_name: buyerName.trim(),
          event_category: selectedEventCategory,
          package_tier: selectedPackageTier,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Sipariş bulunamadı.");
      }

      setRetrievedLicenseKey(data.license_key);
      setRetrievedPackage(data.package || null);
      setLicenseKey(data.license_key);
      setHasCopiedRetrievedKey(false);

      // Etsy siparişinde özel detaylar varsa doldur
      if (data.custom_details?.eventName) {
        setTitle(data.custom_details.eventName);
      } else if (!title && buyerName.trim()) {
        setTitle(buyerName.trim());
      }

      if (data.custom_details?.eventDate) {
        setEventDate(data.custom_details.eventDate);
      }

      if (data.custom_details?.welcomeNote) {
        setExtraNote(data.custom_details.welcomeNote);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sipariş sorgulama hatası.";
      setLicenseError(msg);
    } finally {
      setIsLookingUpOrder(false);
    }
  };

  const handleCopyRetrievedLicense = () => {
    if (!retrievedLicenseKey) return;
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(retrievedLicenseKey);
      setHasCopiedRetrievedKey(true);
    }
  };

  const handleProceedWithRetrievedLicense = () => {
    if (!retrievedLicenseKey || !hasCopiedRetrievedKey) return;
    setShowDirectKeyInput(true);
    setLicenseKey("");
    setRetrievedLicenseKey(null);
  };

  // Lisans Doğrulama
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

      // Pakete uygun varsayılan temayı yükle
      const defaultTheme = getDefaultThemeForPackage(data.package.id);
      setSelectedTheme(defaultTheme);
      if (defaultTheme.fontFamily) {
        loadGoogleFontDynamic(defaultTheme.fontFamily);
      }

      // Pakete ve etkinlik kategorisine göre örnek başlık önerisi
      const cat = getEventCategory(data.package.id);
      if (!title) {
        if (cat === "wedding") {
          setTitle("Leyla & Can Düğünü");
        } else if (cat === "newyear") {
          setTitle("2026 Yılbaşı Partisi");
        } else if (cat === "party") {
          setTitle("Doğum Günü Kutlaması");
        } else if (cat === "corporate") {
          setTitle("2026 Şirket Yıllık Zirvesi");
        } else {
          setTitle("Büyük Kutlama Albümü");
        }
      }

      setCurrentStep(2);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lisans doğrulama hatası.";
      setLicenseError(msg);
      setVerifiedPackage(null);
      setVerifiedKey(null);
    } finally {
      setValidatingLicense(false);
    }
  };

  // Adım 2 Doğrulaması & 3. Adıma Geçiş (KVKK ve Şifre Zorunlu)
  const handleProceedToTheme = () => {
    setFormError("");
    if (!title.trim()) {
      setFormError("Lütfen etkinlik adını girin.");
      return;
    }
    if (password.length < 4) {
      setFormError("Yönetici şifresi en az 4 karakter olmalıdır.");
      return;
    }
    if (!organizerKvkkConsent) {
      setFormError("Lütfen devam etmeden önce KVKK ve 72 saatlik veri imha taahhüdünü onaylayın.");
      return;
    }
    setCurrentStep(3);
  };

  // Adım 3: Etkinliği Başlat ve Kaydet
  const handleCreateSubmit = async () => {
    if (!verifiedKey) {
      setFormError("Öncelikle geçerli bir lisans anahtarı doğrulamalısınız.");
      return;
    }

    const cleanTitle = title.trim();
    const cleanSlug = cleanSimpleSlug(cleanTitle) || `etkinlik-${Math.random().toString(36).substring(2, 6)}`;
    setCreating(true);
    setFormError("");

    try {
      const themePayload: ThemeSettings = {
        ...selectedTheme,
        welcomeTitle: `${cleanTitle} Albümüne Hoş Geldiniz`,
        eventDate: eventDate.trim(),
        extraNote: extraNote.trim(),
        requireModeration: false,
      };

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
          theme_settings: themePayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Etkinlik oluşturulamadı.");
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem(`admin_auth_${cleanSlug}`, password);
      }

      setCreatedSlug(cleanSlug);
      setCurrentStep(4);

      try {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      } catch (c) {
        console.log(c);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Bağlantı hatası.";
      setFormError(msg);
    } finally {
      setCreating(false);
    }
  };

  const copyText = (text: string, type: "guest" | "admin" | "slideshow") => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(text);
      if (type === "guest") {
        setCopiedGuestLink(true);
        setTimeout(() => setCopiedGuestLink(false), 2000);
      } else if (type === "admin") {
        setCopiedAdminLink(true);
        setTimeout(() => setCopiedAdminLink(false), 2000);
      } else {
        setCopiedSlideshowLink(true);
        setTimeout(() => setCopiedSlideshowLink(false), 2000);
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#faf9f6] text-zinc-900 font-sans">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8">
        <div className={`w-full transition-all duration-300 ${currentStep === 3 ? "max-w-5xl" : "max-w-2xl"} space-y-8`}>
          
          {/* ÜST BAŞLIK */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-zinc-200 text-xs font-semibold text-zinc-700 shadow-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Etsy Müşteri Aktivasyon Sihirbazı</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
              Canlı Fotoğraf Albümünüzü Kurun
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-md mx-auto leading-relaxed">
              Adım adım ilerleyerek etkinliğinizi 2 dakikada başlatın ve misafirlerinizden anında anı toplamaya başlayın.
            </p>
          </div>

          {/* ADIM İLERLEME ÇUBUĞU (STEPPER) */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-3 shadow-xs">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { step: 1, title: "1. Lisans", desc: "Doğrulama" },
                { step: 2, title: "2. Detaylar", desc: "Bilgiler & KVKK" },
                { step: 3, title: "3. Tasarım", desc: "Canlı Önizleme" },
                { step: 4, title: "4. Hazır!", desc: "QR & Linkler" },
              ].map((item) => {
                const isPassed = currentStep > item.step;
                const isCurrent = currentStep === item.step;
                return (
                  <div
                    key={item.step}
                    className={`p-2 rounded-xl transition-all ${
                      isCurrent
                        ? "bg-zinc-900 text-white shadow-xs font-bold"
                        : isPassed
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-100 font-medium"
                        : "text-zinc-400 opacity-60"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 text-xs">
                      {isPassed && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                      <span>{item.title}</span>
                    </div>
                    <span className="hidden sm:block text-[10px] opacity-80">{item.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ADIM 1: ETSY SİPARİŞ DOĞRULAMA & LİSANS ALMA */}
          {currentStep === 1 && (
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold text-zinc-900">
                    Adım 1: Etsy Siparişinizi Doğrulayın
                  </h2>
                </div>
                <p className="text-xs text-zinc-500">
                  Etsy faturanızdaki sipariş numaranızı ve adınızı girerek lisans anahtarınızı alın.
                </p>
              </div>

              {licenseError && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                  <span>{licenseError}</span>
                </div>
              )}

              {/* SENARYO A: LİSANS BULUNDU / ÜRETİLDİ -> KOPYALAT VE DEVAM ET */}
              {retrievedLicenseKey ? (
                <div className="p-6 rounded-2xl bg-[#f5ede2] text-[#2c2825] space-y-4 border border-[#e2d5c3] shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8c6b45]">
                      Etsy Siparişinize Özel Lisans Kodunuz
                    </span>
                    <div className="flex items-center gap-1.5">
                      {retrievedPackage?.categoryName && (
                        <span className="text-[11px] font-bold text-[#8c6b45] bg-[#ebdcc8] px-2.5 py-0.5 rounded-full border border-[#d8cfc2]">
                          {retrievedPackage.categoryName}
                        </span>
                      )}
                      {retrievedPackage?.tierName && (
                        <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200">
                          {retrievedPackage.tierName}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* PAKET DETAY ÖZETİ */}
                  {retrievedPackage && (
                    <div className="p-3 bg-white/70 rounded-xl border border-[#e2d5c3] text-xs text-[#524941] flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#2c2825]">{retrievedPackage.name}</span>
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200 text-[11px]">
                        {retrievedPackage.photoLimit ? `${retrievedPackage.photoLimit} Fotoğraf Kotası` : "Sınırsız Fotoğraf"}
                      </span>
                    </div>
                  )}

                  {/* KOD GÖSTERİMİ VE KOPYALAMA BUTONU */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="flex-1 p-3.5 rounded-xl bg-white border border-[#d8cfc2] font-mono text-lg sm:text-xl font-bold text-[#2c2825] tracking-widest text-center select-all shadow-xs">
                      {retrievedLicenseKey}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyRetrievedLicense}
                      className={`px-5 py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-xs ${
                        hasCopiedRetrievedKey
                          ? "bg-emerald-700 text-white"
                          : "bg-[#2c2825] hover:bg-[#453e39] text-white"
                      }`}
                    >
                      {hasCopiedRetrievedKey ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-300" />
                          <span>Kopyalandı!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Kodu Kopyala</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* BİLGİLENDİRME & KOPYALAMADAN GEÇİLEMEZ UYARISI */}
                  <div className="pt-1">
                    {hasCopiedRetrievedKey ? (
                      <p className="text-xs text-emerald-800 font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>Lisans kodu kopyalandı! Aşağıdaki butona basarak kuruluma devam edebilirsiniz.</span>
                      </p>
                    ) : (
                      <p className="text-xs text-[#8c6b45] font-semibold">
                        * Kuruluma devam edebilmek için lütfen yukarıdaki &ldquo;Kodu Kopyala&rdquo; butonuna basınız.
                      </p>
                    )}
                  </div>

                  {/* DEVAM ET BUTONU (KOPYALANANA KADAR KİLİTLİ) */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleProceedWithRetrievedLicense}
                      disabled={!hasCopiedRetrievedKey}
                      className={`w-full py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        hasCopiedRetrievedKey
                          ? "bg-[#2c2825] hover:bg-[#453e39] text-white shadow-md cursor-pointer"
                          : "bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed opacity-60"
                      }`}
                    >
                      <span>Kodu Kopyaladım, Lisansımı Girmeye Geç</span>
                      <ArrowRight className="h-4 w-4 text-amber-300" />
                    </button>
                  </div>
                </div>
              ) : (
                /* SENARYO B: ETSY SİPARİŞ SORGULAMA FORMU */
                <form onSubmit={handleLookupOrder} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        İsim Soyisim <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Örn: Leyla Kaya"
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Etsy Sipariş Numarası <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Örn: 3849201847"
                        value={orderNumber}
                        onChange={(e) => setOrderNumber(e.target.value)}
                        className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-900"
                      />
                    </div>
                  </div>

                  {/* ÇİFT BÖLME: SATIN ALINAN ETKİNLİK TÜRÜ & PAKET SEVİYESİ */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                        Satın Aldığınız Etsy Ürünü (Etkinlik)
                      </label>
                      <select
                        value={selectedEventCategory}
                        onChange={(e) => setSelectedEventCategory(e.target.value as EventCategory)}
                        className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-900 bg-white focus:outline-none focus:border-zinc-900 cursor-pointer"
                      >
                        {EVENT_CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.icon} {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                        Seçtiğiniz Varyasyon (Paket Seviyesi)
                      </label>
                      <select
                        value={selectedPackageTier}
                        onChange={(e) => setSelectedPackageTier(e.target.value as PackageTier)}
                        className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-900 bg-white focus:outline-none focus:border-zinc-900 cursor-pointer"
                      >
                        {PACKAGE_TIERS.map((tier) => (
                          <option key={tier.id} value={tier.id}>
                            {tier.name} — {tier.photoLimitText}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLookingUpOrder || !orderNumber.trim() || !buyerName.trim()}
                    className="w-full py-3.5 px-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-sm"
                  >
                    {isLookingUpOrder ? (
                      <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                    ) : (
                      <>
                        <span>Siparişi Doğrula & Lisansımı Getir</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>

                  {/* DOĞRUDAN KOD GİRME ALANI TOGGLE */}
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setShowDirectKeyInput(!showDirectKeyInput)}
                      className="text-xs text-zinc-500 hover:text-zinc-800 underline underline-offset-2 cursor-pointer"
                    >
                      {showDirectKeyInput
                        ? "Etsy Sipariş Formuna Geri Dön"
                        : "Zaten bir lisans anahtarım var (Doğrudan Gir)"}
                    </button>
                  </div>

                  {showDirectKeyInput && (
                    <div className="p-5 rounded-2xl bg-[#faf8f5] border border-[#e2d5c3] space-y-4 animate-in fade-in">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-[#2c2825]">
                          Lisans Anahtarınızı Giriniz <span className="text-rose-500">*</span>
                        </label>
                        <p className="text-[11px] text-[#73685c]">
                          Kopyaladığınız lisans kodunu aşağıdaki alana girin veya yapıştırın.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Örn: WED-123456-2026"
                          value={licenseKey}
                          onChange={(e) => setLicenseKey(e.target.value)}
                          className="flex-1 rounded-xl border border-[#d8cfc2] px-3.5 py-3 text-sm font-mono uppercase bg-white focus:outline-none focus:border-[#2c2825]"
                        />
                        <button
                          type="button"
                          onClick={() => handleValidateLicense()}
                          disabled={validatingLicense || !licenseKey.trim()}
                          className="px-6 py-3 rounded-xl bg-[#2c2825] hover:bg-[#453e39] text-white text-xs font-bold cursor-pointer disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          {validatingLicense ? (
                            <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                          ) : (
                            <>
                              <span>Doğrula & Kuruluma Başla</span>
                              <ArrowRight className="h-4 w-4 text-amber-300" />
                            </>
                          )}
                        </button>
                      </div>

                      {/* Hızlı Demo Lisansları */}
                      <div className="pt-1 border-t border-[#f0eae1]">
                        <span className="text-[10px] text-[#8c8072] font-semibold block mb-1">
                          Veya hazır test lisanslarından birini seçin:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {DEMO_LICENSES.map((lic) => (
                            <button
                              key={lic.key}
                              type="button"
                              onClick={() => {
                                setLicenseKey(lic.key);
                                handleValidateLicense(lic.key);
                              }}
                              className="px-2.5 py-1 rounded-lg border border-[#e2d5c3] bg-white text-[11px] font-mono text-[#2c2825] hover:bg-[#f5ede2] cursor-pointer transition-colors"
                            >
                              {lic.key}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          )}

          {/* ADIM 2: ETKİNLİK DETAYLARI & YÖNETİM PANELİ LİNKİ & KVKK */}
          {currentStep === 2 && verifiedPackage && (
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
              {/* Onaylanmış Paket Bilgisi */}
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold text-emerald-900">
                    {verifiedPackage.name}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-emerald-700 px-2 py-0.5 rounded-md bg-white border border-emerald-200">
                  {verifiedKey}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-700">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold text-zinc-900">
                    Adım 2: Etkinlik Bilgileri ve Yönetici Paneli
                  </h2>
                </div>
                <p className="text-xs text-zinc-500">
                  Yönetici panelinizin adresini ve giriş şifrenizi belirleyin.
                </p>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
                  {formError}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Etkinlik / Çift Adı <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Leyla ve Ali"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 font-medium"
                  />
                </div>

                {/* YÖNETİM PANELİ ADRESİ VE NOT ALINIZ UYARISI */}
                <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-amber-700" />
                      <span>Yönetim Paneli Giriş Adresiniz:</span>
                    </span>
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                      Düz & Kolay Link
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 p-2.5 rounded-xl bg-white border border-amber-200 font-mono text-xs sm:text-sm font-bold text-zinc-900 truncate select-all">
                      {origin ? `${origin}/${cleanSimpleSlug(title) || "leylaveali"}/admin` : `/${cleanSimpleSlug(title) || "leylaveali"}/admin`}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${origin || ""}/${cleanSimpleSlug(title) || "leylaveali"}/admin`;
                        if (typeof window !== "undefined") {
                          navigator.clipboard.writeText(url);
                          setCopiedStep2AdminLink(true);
                          setTimeout(() => setCopiedStep2AdminLink(false), 2000);
                        }
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-amber-900 hover:bg-amber-800 text-white text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 shadow-xs"
                    >
                      {copiedStep2AdminLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>Kopyalandı!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Adresi Kopyala</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs font-bold text-amber-950 flex items-center gap-1 pt-0.5">
                    <span>⚠️ Lütfen yönetim panelinizin adresini not alınız!</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Etkinlik Tarihi <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Örn: 24 Ekim 2026"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1">
                      <Lock className="h-3 w-3 text-zinc-500" />
                      <span>Yönetici Şifreniz <span className="text-rose-500">*</span></span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      placeholder="En az 4 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Misafir Karşılama Notu (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    placeholder="Örn: Fotoğraflarınızı canlı albüme hemen yükleyin!"
                    value={extraNote}
                    onChange={(e) => setExtraNote(e.target.value)}
                    className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                {/* KVKK & 72 SAAT İMHA TAAHHÜDÜ (TEK SATIR & AÇILIR PANEL) */}
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-3.5 space-y-2.5 transition-all">
                  <div className="flex items-center justify-between gap-3">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs font-semibold text-zinc-800">
                      <input
                        type="checkbox"
                        required
                        checked={organizerKvkkConsent}
                        onChange={(e) => setOrganizerKvkkConsent(e.target.checked)}
                        className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer shrink-0"
                      />
                      <span>KVKK ve 72 Saatlik Otomatik Veri İmhası Taahhüdü</span>
                      <span className="text-rose-500 font-bold">*</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowOrganizerKvkkDetails(!showOrganizerKvkkDetails)}
                      className="text-xs text-zinc-600 hover:text-zinc-900 underline underline-offset-2 cursor-pointer shrink-0 flex items-center gap-1"
                    >
                      <span>{showOrganizerKvkkDetails ? "Kapat" : "Metni Oku"}</span>
                      {showOrganizerKvkkDetails ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  </div>

                  {showOrganizerKvkkDetails && (
                    <div className="pt-2 border-t border-zinc-200 text-[11px] text-zinc-600 space-y-1.5 leading-relaxed animate-in fade-in">
                      <p>• <strong>72 Saatlik Saklama:</strong> Yüklenen tüm fotoğraflar etkinlikten itibaren 72 saat sonra sunuculardan kalıcı olarak silinir.</p>
                      <p>• <strong>ZIP Arşiv:</strong> Etkinlik bitiminde yönetim panelinizden tüm albümü tek tıkla indirebilirsiniz.</p>
                      <p>• <strong>Kişisel Veri Koruması:</strong> Fotoğraflar şifreli saklanır ve üçüncü şahıslara aktarılmaz.</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="px-5 py-3 rounded-2xl border border-zinc-200 hover:bg-zinc-50 text-xs font-bold text-zinc-700 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Geri</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleProceedToTheme}
                    className="px-6 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <span>Tasarım Seçimine Geç</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ADIM 3: TEMA, RENK VE YANDA CANLI TELEFON ÖNİZLEMESİ */}
          {currentStep === 3 && verifiedPackage && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* SOL SÜTUN: ÖZELLEŞTİRME KONTROLLERİ */}
              <div className="lg:col-span-7 rounded-3xl border border-zinc-200 bg-white p-6 sm:p-7 shadow-xs space-y-5">
                <div className="space-y-1 border-b border-zinc-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                      <Palette className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-zinc-900">
                      Adım 3: Etkinlik Teması ve Arka Plan
                    </h2>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Paketinize özel hazırlanmış temayı inceleyin, hazır arka planlardan seçin veya kendi fotoğrafınızı yükleyin.
                  </p>
                </div>

                {/* KONTROLLER: STARTER PAKETİ İÇİN KISITLI, DİĞER TÜM PAKETLER İÇİN TAM ERİŞİM */}
                {isStarterTier(verifiedPackage.id) ? (
                  /* ================= STARTER PAKETİ: KISITLI TASARIM ================= */
                  <div className="space-y-4">
                    {/* Sabit Tema Uyarı ve Bilgilendirme Kartı */}
                    <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/80 text-amber-950 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                          <Lock className="h-4 w-4 text-amber-700" />
                          <span>{verifiedPackage.categoryName || "Etkinlik"} — {verifiedPackage.tierName || "Başlangıç (50 Foto)"}</span>
                        </span>
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100/90 px-2.5 py-0.5 rounded-md border border-amber-200">
                          Kısıtlı Tema Modu
                        </span>
                      </div>
                      <p className="text-xs text-amber-800 leading-relaxed">
                        Başlangıç paketinde renk paleti, hazır şablonlar ve yazı tipleri konsept gereği sabittir. Etkinlik temanız paketinize özel hazır pastel konseptiyle sabitlenmiştir. Dilediğiniz şablonu, özel renkleri ve Google Fonts yazı tiplerini serbestçe seçmek için <strong>Standart (250 Foto) veya VIP (Sınırsız)</strong> pakete geçiş yapabilirsiniz.
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-white border border-amber-200 shadow-2xs">
                          <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: selectedTheme.primaryColor }} title="Ana Renk" />
                          <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: selectedTheme.secondaryColor }} title="Vurgu Rengi" />
                          <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: selectedTheme.tertiaryColor }} title="Detay Rengi" />
                          <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: selectedTheme.backgroundColor }} title="Zemin Rengi" />
                        </div>
                        <span className="text-[11px] font-medium text-amber-900">Sabit Konsept Renkleri</span>
                      </div>
                    </div>

                    {/* Sabit Font Bilgisi */}
                    <div className="p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50/80 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                        <Lock className="h-3 w-3" /> Sabit Yazı Tipi
                      </span>
                      <p className="text-xs font-semibold text-zinc-800">
                        {selectedTheme.fontFamily || "Playfair Display"}
                      </p>
                    </div>

                    {/* Starter Hazır Arka Planlar */}
                    <div className="space-y-2 pt-1 border-t border-zinc-100">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
                          <ImageIcon className="h-3.5 w-3.5 text-zinc-500" />
                          <span>{verifiedPackage.categoryName || "Etkinlik"} Hazır Arka Planları</span>
                        </label>
                        <span className="text-[10px] text-zinc-400">1 Tıkla Seçin</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {getCuratedBackgroundsForPackage(verifiedPackage.id).map((bg) => {
                          const isSelected = (!bg.url && !selectedTheme.backgroundImageUrl) || (Boolean(bg.url) && selectedTheme.backgroundImageUrl === bg.url);
                          return (
                            <button
                              key={bg.id}
                              type="button"
                              onClick={() => {
                                if (!bg.url) {
                                  setSelectedTheme((prev) => ({
                                    ...prev,
                                    backgroundType: "color",
                                    backgroundImageUrl: "",
                                    backgroundColor: "#ffffff",
                                  }));
                                } else {
                                  setSelectedTheme((prev) => ({
                                    ...prev,
                                    backgroundType: "image",
                                    backgroundImageUrl: bg.url,
                                  }));
                                }
                              }}
                              className={`group relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer aspect-video sm:aspect-square flex flex-col justify-end text-left ${
                                isSelected
                                  ? "border-zinc-900 ring-2 ring-zinc-900/20 shadow-md scale-[1.02]"
                                  : "border-zinc-200 hover:border-zinc-400 opacity-80 hover:opacity-100"
                              }`}
                            >
                              {bg.url ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={bg.thumb || bg.url}
                                  alt={bg.name}
                                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="absolute inset-0 bg-white border border-zinc-200 flex flex-col items-center justify-center p-2 text-center">
                                  <span className="text-xs font-bold text-zinc-900">Net Beyaz</span>
                                  <span className="text-[9px] text-zinc-400">Sade Zemin</span>
                                </div>
                              )}
                              <div className="relative z-10 p-1.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent w-full">
                                <span className="text-[10px] font-semibold text-white block truncate leading-tight drop-shadow-sm">
                                  {bg.name}
                                </span>
                              </div>
                              {isSelected && (
                                <div className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-zinc-900 text-white flex items-center justify-center shadow">
                                  <Check className="h-2.5 w-2.5" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Kendi Resmini Yükleme */}
                    <div className="space-y-2 pt-1 border-t border-zinc-100">
                      <input
                        ref={bgInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleCustomBgFileChange}
                      />
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                            <Upload className="h-3.5 w-3.5 text-zinc-700" />
                            <span>Kendi Özel Arka Plan Resminizi Yükleyin</span>
                          </span>
                          <p className="text-[11px] text-zinc-500">
                            Cihazınızdan dilediğiniz özel bir görseli yükleyebilirsiniz.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => bgInputRef.current?.click()}
                          className="px-4 py-2.5 rounded-xl bg-white border border-zinc-300 hover:bg-zinc-100 text-xs font-bold text-zinc-800 transition-all cursor-pointer shrink-0 flex items-center justify-center gap-1.5 shadow-xs"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          <span>Resim Seç / Yükle</span>
                        </button>
                      </div>

                      {/* Bulanıklık Slider */}
                      <div className="flex items-center justify-between gap-3 px-1 pt-1 text-xs">
                        <div className="flex items-center gap-1.5 text-zinc-600">
                          <Sliders className="h-3.5 w-3.5" />
                          <span className="text-[11px] font-semibold">Arka Plan Bulanıklık Seviyesi:</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="0"
                            max="20"
                            step="1"
                            value={selectedTheme.backgroundBlur ?? 6}
                            onChange={(e) =>
                              setSelectedTheme({
                                ...selectedTheme,
                                backgroundBlur: parseInt(e.target.value, 10),
                              })
                            }
                            className="w-28 sm:w-36 accent-zinc-900 cursor-pointer"
                          />
                          <span className="text-[11px] font-mono font-bold text-zinc-700 w-7 text-right">
                            {selectedTheme.backgroundBlur ?? 6}px
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ================= DİĞER TÜM PAKETLER: TÜM TEMAYA TAM MÜDAHALE ================= */
                  <div className="space-y-5">
                    {/* 1. HAZIR TASARIM ŞABLONLARI */}
                    <div className="space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                          <Layers className="h-4 w-4 text-purple-600" />
                          <span>Hazır Tasarım Şablonları ({EVENT_TEMPLATES.length})</span>
                        </label>
                        <div className="flex flex-wrap gap-1">
                          {[
                            "Tümü",
                            "Düğün",
                            "Nişan & Söz",
                            "Kına & Bekarlığa Veda",
                            "Yılbaşı",
                            "Doğum Günü",
                            "Gala & Parti",
                            "Mezuniyet & Balo",
                          ].map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setThemeCategory(cat)}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                                themeCategory === cat
                                  ? "bg-zinc-900 text-white"
                                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto p-1.5 rounded-2xl border border-zinc-200 bg-zinc-50/50">
                        {(themeCategory === "Tümü"
                          ? EVENT_TEMPLATES
                          : EVENT_TEMPLATES.filter((t) => t.category === themeCategory)
                        ).map((tmpl) => (
                          <button
                            key={tmpl.id}
                            type="button"
                            onClick={() => handleApplyTemplate(tmpl)}
                            className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                              selectedTheme.templateId === tmpl.id
                                ? "border-purple-600 ring-2 ring-purple-600/20 bg-purple-50/50 font-semibold"
                                : "border-zinc-200 bg-white hover:border-zinc-300"
                            }`}
                          >
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 block w-fit mb-1">
                              {tmpl.category}
                            </span>
                            <p className="font-bold text-zinc-900 truncate">{tmpl.name}</p>
                            <p className="text-[10px] text-zinc-400 truncate mt-0.5" style={{ fontFamily: tmpl.fontFamily }}>
                              {tmpl.fontFamily}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 2. PASTEL PALETLER VE 5 DETAYLI RENK SEÇİCİ */}
                    <div className="space-y-2.5 pt-2 border-t border-zinc-100">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                          <Palette className="h-4 w-4 text-purple-600" />
                          <span>Pastel Renk Paletleri & Detaylı Renk Seçiciler</span>
                        </label>
                        <span className="text-[10px] text-zinc-400 font-semibold uppercase">
                          Tek Tıkla Pastel Uygula
                        </span>
                      </div>

                      {/* Hızlı Pastel Palet Butonları */}
                      <div className="flex flex-wrap gap-1.5 pb-1">
                        {[
                          { name: "🌿 Adaçayı & Keten", primary: "#546e55", secondary: "#9bb59c", tertiary: "#e1ebe0", bg: "#f4f6f3", text: "#202a21" },
                          { name: "🌸 Gül Kurusu & Kaşmir", primary: "#9c5f6e", secondary: "#d59fa9", tertiary: "#f0dbe0", bg: "#f9f4f5", text: "#2b1b20" },
                          { name: "🍑 Şeftali & Vanilya", primary: "#c86d51", secondary: "#e6b09c", tertiary: "#f3e3d9", bg: "#faf5f0", text: "#382923" },
                          { name: "❄️ Kar Mavisi & Buz", primary: "#4f728c", secondary: "#9ec0d6", tertiary: "#deedf5", bg: "#f0f5f9", text: "#1d2933" },
                          { name: "🪻 Lavanta & Leylak", primary: "#71638a", secondary: "#b2a5c9", tertiary: "#e5e0ee", bg: "#f5f3f8", text: "#262030" },
                          { name: "☕ Ilık Yulaf & Latte", primary: "#9e6f54", secondary: "#d4a991", tertiary: "#ece0d6", bg: "#f8f5f0", text: "#32231a" },
                        ].map((p) => (
                          <button
                            key={p.name}
                            type="button"
                            onClick={() =>
                              setSelectedTheme((prev) => ({
                                ...prev,
                                primaryColor: p.primary,
                                buttonColor: p.primary,
                                secondaryColor: p.secondary,
                                accentColor: p.secondary,
                                tertiaryColor: p.tertiary,
                                backgroundColor: p.bg,
                                textColor: p.text,
                              }))
                            }
                            className="px-2.5 py-1 rounded-xl text-[11px] font-semibold border border-zinc-200 hover:border-zinc-400 bg-white shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: p.primary }} />
                            <span>{p.name}</span>
                          </button>
                        ))}
                      </div>

                      {/* 5 Renk Seçici Izgarası */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50/50">
                        {/* Birincil Buton Rengi */}
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            Birincil (Buton)
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedTheme.primaryColor || selectedTheme.buttonColor || "#546e55"}
                              onChange={(e) =>
                                setSelectedTheme((prev) => ({
                                  ...prev,
                                  primaryColor: e.target.value,
                                  buttonColor: e.target.value,
                                }))
                              }
                              className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                            />
                            <span className="text-[10px] font-mono text-zinc-600">
                              {selectedTheme.primaryColor || selectedTheme.buttonColor}
                            </span>
                          </div>
                        </div>

                        {/* İkincil Vurgu Rengi */}
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            İkincil (Vurgu)
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedTheme.secondaryColor || selectedTheme.accentColor || "#9bb59c"}
                              onChange={(e) =>
                                setSelectedTheme((prev) => ({
                                  ...prev,
                                  secondaryColor: e.target.value,
                                  accentColor: e.target.value,
                                }))
                              }
                              className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                            />
                            <span className="text-[10px] font-mono text-zinc-600">
                              {selectedTheme.secondaryColor || selectedTheme.accentColor}
                            </span>
                          </div>
                        </div>

                        {/* Üçüncül Detay Rengi */}
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            Üçüncül (Detay)
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedTheme.tertiaryColor || "#e1ebe0"}
                              onChange={(e) =>
                                setSelectedTheme((prev) => ({
                                  ...prev,
                                  tertiaryColor: e.target.value,
                                }))
                              }
                              className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                            />
                            <span className="text-[10px] font-mono text-zinc-600">
                              {selectedTheme.tertiaryColor || "#e1ebe0"}
                            </span>
                          </div>
                        </div>

                        {/* Zemin / Arka Plan Rengi */}
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            Zemin (Arka Plan)
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedTheme.backgroundColor || "#f4f6f3"}
                              onChange={(e) =>
                                setSelectedTheme((prev) => ({
                                  ...prev,
                                  backgroundColor: e.target.value,
                                }))
                              }
                              className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                            />
                            <span className="text-[10px] font-mono text-zinc-600">
                              {selectedTheme.backgroundColor || "#f4f6f3"}
                            </span>
                          </div>
                        </div>

                        {/* Metin / Başlık Rengi */}
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                            Yazı & Başlık
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedTheme.textColor || "#202a21"}
                              onChange={(e) =>
                                setSelectedTheme((prev) => ({
                                  ...prev,
                                  textColor: e.target.value,
                                }))
                              }
                              className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                            />
                            <span className="text-[10px] font-mono text-zinc-600">
                              {selectedTheme.textColor || "#202a21"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 3. GOOGLE FONTS KATALOĞU VE ÖZEL FONT GİRİŞİ */}
                    <div className="space-y-2.5 pt-2 border-t border-zinc-100">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                        <Type className="h-4 w-4 text-indigo-600" />
                        <span>Google Fonts Kataloğu & Özel Font Girişi</span>
                      </label>

                      <div className="space-y-2">
                        <select
                          value={selectedTheme.fontFamily || "Playfair Display"}
                          onChange={(e) => {
                            const newFont = e.target.value;
                            loadGoogleFontDynamic(newFont);
                            setSelectedTheme((prev) => ({ ...prev, fontFamily: newFont }));
                          }}
                          className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs text-zinc-900 bg-white focus:outline-none focus:border-zinc-900 cursor-pointer"
                        >
                          {POPULAR_GOOGLE_FONTS.map((f) => (
                            <option key={f.name} value={f.name}>
                              {f.name} ({f.category})
                            </option>
                          ))}
                        </select>

                        {/* Özel Font Yazma Alanı */}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Veya Google Fonts'tan dilediğiniz font adını yazın..."
                            value={customFontInput}
                            onChange={(e) => setCustomFontInput(e.target.value)}
                            className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-900"
                          />
                          <button
                            type="button"
                            onClick={handleCustomFontSubmit}
                            className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold shrink-0 cursor-pointer"
                          >
                            Uygula
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 4. ARKA PLAN VE BULANIKLIK */}
                    <div className="space-y-2.5 pt-2 border-t border-zinc-100">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
                          <ImageIcon className="h-3.5 w-3.5 text-zinc-500" />
                          <span>
                            {verifiedPackage.id === "wedding"
                              ? "Düğün & Romantik Hazır Arka Planlar"
                              : verifiedPackage.id === "newyear"
                              ? "Yılbaşı & Parti Hazır Arka Planları"
                              : verifiedPackage.id === "corporate"
                              ? "Kurumsal Arka Plan Seçenekleri"
                              : "VIP Hazır Arka Plan Seçenekleri"}
                          </span>
                        </label>
                        <span className="text-[10px] text-zinc-400">1 Tıkla Seçin</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {getCuratedBackgroundsForPackage(verifiedPackage.id).map((bg) => {
                          const isSelected = (!bg.url && !selectedTheme.backgroundImageUrl) || (Boolean(bg.url) && selectedTheme.backgroundImageUrl === bg.url);
                          return (
                            <button
                              key={bg.id}
                              type="button"
                              onClick={() => {
                                if (!bg.url) {
                                  setSelectedTheme((prev) => ({
                                    ...prev,
                                    backgroundType: "color",
                                    backgroundImageUrl: "",
                                    backgroundColor: "#ffffff",
                                  }));
                                } else {
                                  setSelectedTheme((prev) => ({
                                    ...prev,
                                    backgroundType: "image",
                                    backgroundImageUrl: bg.url,
                                  }));
                                }
                              }}
                              className={`group relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer aspect-video sm:aspect-square flex flex-col justify-end text-left ${
                                isSelected
                                  ? "border-zinc-900 ring-2 ring-zinc-900/20 shadow-md scale-[1.02]"
                                  : "border-zinc-200 hover:border-zinc-400 opacity-80 hover:opacity-100"
                              }`}
                            >
                              {bg.url ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={bg.thumb || bg.url}
                                  alt={bg.name}
                                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="absolute inset-0 bg-white border border-zinc-200 flex flex-col items-center justify-center p-2 text-center">
                                  <span className="text-xs font-bold text-zinc-900">Net Beyaz</span>
                                  <span className="text-[9px] text-zinc-400">Sade Zemin</span>
                                </div>
                              )}
                              <div className="relative z-10 p-1.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent w-full">
                                <span className="text-[10px] font-semibold text-white block truncate leading-tight drop-shadow-sm">
                                  {bg.name}
                                </span>
                              </div>
                              {isSelected && (
                                <div className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-zinc-900 text-white flex items-center justify-center shadow">
                                  <Check className="h-2.5 w-2.5" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Kendi Resmini Yükleme */}
                      <div className="pt-2">
                        <input
                          ref={bgInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleCustomBgFileChange}
                        />
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                          <div className="space-y-0.5">
                            <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                              <Upload className="h-3.5 w-3.5 text-zinc-700" />
                              <span>Kendi Özel Arka Plan Resminizi Yükleyin</span>
                            </span>
                            <p className="text-[11px] text-zinc-500">
                              Cihazınızdan davetiye veya dilediğiniz özel bir görseli yükleyebilirsiniz.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => bgInputRef.current?.click()}
                            className="px-4 py-2.5 rounded-xl bg-white border border-zinc-300 hover:bg-zinc-100 text-xs font-bold text-zinc-800 transition-all cursor-pointer shrink-0 flex items-center justify-center gap-1.5 shadow-xs"
                          >
                            <Camera className="h-3.5 w-3.5" />
                            <span>Resim Seç / Yükle</span>
                          </button>
                        </div>
                      </div>

                      {/* Bulanıklık Slider */}
                      <div className="flex items-center justify-between gap-3 px-1 pt-1 text-xs">
                        <div className="flex items-center gap-1.5 text-zinc-600">
                          <Sliders className="h-3.5 w-3.5" />
                          <span className="text-[11px] font-semibold">Arka Plan Bulanıklık Seviyesi:</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="0"
                            max="20"
                            step="1"
                            value={selectedTheme.backgroundBlur ?? 6}
                            onChange={(e) =>
                              setSelectedTheme((prev) => ({
                                ...prev,
                                backgroundBlur: parseInt(e.target.value, 10),
                              }))
                            }
                            className="w-28 sm:w-36 accent-zinc-900 cursor-pointer"
                          />
                          <span className="text-[11px] font-mono font-bold text-zinc-700 w-7 text-right">
                            {selectedTheme.backgroundBlur ?? 6}px
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigasyon Butonları */}
                <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Bilgilere Dön</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCreateSubmit}
                    disabled={creating}
                    className="px-6 py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {creating ? (
                      <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                    ) : (
                      <>
                        <span>Etkinliği Başlat ve Canlıya Al 🚀</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* SAĞ SÜTUN: 1:1 CANLI MOBİL TELEFON ÖNİZLEMESİ */}
              <div className="lg:col-span-5 flex flex-col items-center sticky top-24">
                <div className="w-full max-w-[320px] rounded-[44px] p-2.5 shadow-2xl border-4 border-zinc-800 bg-zinc-950">
                  <div
                    className="rounded-[34px] min-h-[550px] flex flex-col justify-between overflow-hidden relative text-center shadow-inner"
                    style={{
                      backgroundColor: selectedTheme.backgroundColor || "#f4f6f3",
                      color: selectedTheme.textColor || "#202a21",
                    }}
                  >
                    {/* Arka Plan Görseli / Blur Katmanı */}
                    {selectedTheme.backgroundType === "image" && selectedTheme.backgroundImageUrl && (
                      <div
                        className="absolute inset-0 bg-cover bg-center pointer-events-none transition-all duration-500"
                        style={{ backgroundImage: `url(${selectedTheme.backgroundImageUrl})` }}
                      >
                        <div
                          className="absolute inset-0 transition-all duration-300"
                          style={{
                            backgroundColor: selectedTheme.backgroundColor
                              ? `${selectedTheme.backgroundColor}d5`
                              : "rgba(244, 246, 243, 0.88)",
                            backdropFilter: `blur(${selectedTheme.backgroundBlur ?? 5}px)`,
                            WebkitBackdropFilter: `blur(${selectedTheme.backgroundBlur ?? 5}px)`,
                          }}
                        />
                      </div>
                    )}

                    {/* Telefon Çentiği */}
                    <div className="relative z-20 pt-2 pb-1">
                      <div className="w-20 h-3.5 bg-black/80 rounded-full mx-auto" />
                    </div>

                    {/* Üst Bar */}
                    <div className="relative z-10 px-4 py-1.5 flex items-center justify-between border-b border-black/5">
                      <span
                        className="text-[9px] font-bold tracking-wider uppercase truncate max-w-[170px]"
                        style={{ color: selectedTheme.textColor || "inherit", opacity: 0.8 }}
                      >
                        {title || "Etkinlik Albümü"}
                      </span>
                      <span className="text-[9px] opacity-70">🔒</span>
                    </div>

                    {/* İçerik */}
                    <div className="relative z-10 flex-1 px-4 py-3 space-y-2.5 flex flex-col justify-center">
                      {/* Tarih Rozeti */}
                      {eventDate && (
                        <div className="flex justify-center">
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs backdrop-blur-md"
                            style={{
                              backgroundColor: selectedTheme.secondaryColor ? `${selectedTheme.secondaryColor}30` : "rgba(0,0,0,0.06)",
                              color: selectedTheme.secondaryColor || selectedTheme.textColor || "#202a21",
                              border: `1px solid ${selectedTheme.secondaryColor ? `${selectedTheme.secondaryColor}60` : "rgba(0,0,0,0.12)"}`,
                            }}
                          >
                            {getEventCategory(verifiedPackage.id) === "corporate" ? eventDate : `📅 ${eventDate}`}
                          </span>
                        </div>
                      )}

                      {/* Başlık */}
                      <h4
                        className={`text-xl leading-tight px-1 ${getEventCategory(verifiedPackage.id) === "corporate" ? "font-extrabold tracking-tight text-zinc-950" : "font-bold tracking-tight"}`}
                        style={{
                          color: selectedTheme.textColor,
                          fontFamily: selectedTheme.fontFamily || (getEventCategory(verifiedPackage.id) === "corporate" ? "Inter, sans-serif" : "inherit"),
                        }}
                      >
                        {title || (getEventCategory(verifiedPackage.id) === "corporate" ? "Kurumsal Etkinlik Albümü" : "Albümünüze Hoş Geldiniz")}
                      </h4>

                      {/* Karşılama Mesajı */}
                      <p
                        className="text-[10px] leading-relaxed opacity-85 px-1"
                        style={{ color: selectedTheme.textColor }}
                      >
                        {selectedTheme.welcomeMessage || (getEventCategory(verifiedPackage.id) === "corporate" ? "Etkinlik fotoğraflarınızı doğrudan albüme yükleyin." : "Bu özel günden yakaladığınız en tatlı anları bizimle paylaşın.")}
                      </p>

                      {/* Ekstra Not Kutusu */}
                      {extraNote && (
                        <div
                          className="p-1.5 rounded-xl text-[9px] backdrop-blur-md shadow-xs"
                          style={{
                            backgroundColor: selectedTheme.tertiaryColor ? `${selectedTheme.tertiaryColor}25` : "rgba(0,0,0,0.05)",
                            color: selectedTheme.textColor,
                            border: `1px dashed ${selectedTheme.tertiaryColor ? `${selectedTheme.tertiaryColor}70` : "rgba(0,0,0,0.15)"}`,
                          }}
                        >
                          {getEventCategory(verifiedPackage.id) === "corporate" ? extraNote : `💬 ${extraNote}`}
                        </div>
                      )}

                      {/* Buton */}
                      <div className="pt-1">
                        <div
                          className="w-full py-2.5 px-3 rounded-xl text-center text-xs font-bold shadow-md flex items-center justify-center gap-1.5"
                          style={{
                            backgroundColor: selectedTheme.primaryColor || selectedTheme.buttonColor,
                            color: selectedTheme.buttonTextColor || "#ffffff",
                          }}
                        >
                          <span>{getEventCategory(verifiedPackage.id) === "corporate" ? "Fotoğraf Yükle" : "📷 Fotoğraf Çek / Yükle"}</span>
                        </div>
                      </div>

                      {/* Canlı Akış Önizlemesi */}
                      <div className="pt-1">
                        <div className="text-[8px] font-bold uppercase tracking-wider opacity-60 mb-1 text-left">
                          Canlı Galeri
                        </div>
                        <div className="grid grid-cols-3 gap-1 opacity-90">
                          {getEventCategory(verifiedPackage.id) === "corporate" ? (
                            <>
                              <div className="aspect-square rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-[10px] font-mono text-zinc-500 font-semibold">
                                01
                              </div>
                              <div className="aspect-square rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-[10px] font-mono text-zinc-500 font-semibold">
                                02
                              </div>
                              <div className="aspect-square rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-[10px] font-mono text-zinc-500 font-semibold">
                                03
                              </div>
                            </>
                          ) : (
                            <>
                              <div
                                className="aspect-square rounded-lg flex items-center justify-center text-[10px]"
                                style={{
                                  backgroundColor: selectedTheme.tertiaryColor ? `${selectedTheme.tertiaryColor}40` : "rgba(0,0,0,0.05)",
                                  border: `1px solid ${selectedTheme.secondaryColor ? `${selectedTheme.secondaryColor}40` : "rgba(0,0,0,0.1)"}`,
                                }}
                              >
                                🌸
                              </div>
                              <div
                                className="aspect-square rounded-lg flex items-center justify-center text-[10px]"
                                style={{
                                  backgroundColor: selectedTheme.tertiaryColor ? `${selectedTheme.tertiaryColor}40` : "rgba(0,0,0,0.05)",
                                  border: `1px solid ${selectedTheme.secondaryColor ? `${selectedTheme.secondaryColor}40` : "rgba(0,0,0,0.1)"}`,
                                }}
                              >
                                🥂
                              </div>
                              <div
                                className="aspect-square rounded-lg flex items-center justify-center text-[10px]"
                                style={{
                                  backgroundColor: selectedTheme.tertiaryColor ? `${selectedTheme.tertiaryColor}40` : "rgba(0,0,0,0.05)",
                                  border: `1px solid ${selectedTheme.secondaryColor ? `${selectedTheme.secondaryColor}40` : "rgba(0,0,0,0.1)"}`,
                                }}
                              >
                                ✨
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Alt Çubuk */}
                    <div className="relative z-10 pb-2">
                      <div className="w-20 h-1 rounded-full mx-auto opacity-30 bg-current" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ADIM 4: TEBRİKLER! KURULUM TAMAMLANDI */}
          {currentStep === 4 && (
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="text-center space-y-2 pb-4 border-b border-zinc-100">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto text-xl border border-emerald-100">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
                  Etkinlik Albümünüz Başarıyla Oluşturuldu
                </h2>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  Aşağıdaki bağlantıları kaydedebilir ve doğrudan yönetici panelinize geçebilirsiniz.
                </p>
              </div>

              {/* 72 SAAT VERİ SAKLAMA BİLGİLENDİRMESİ (SADE & NET) */}
              <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/80 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-zinc-900">
                  <Clock className="h-4 w-4 text-zinc-700 shrink-0" />
                  <span>72 Saatlik Otomatik Saklama Süresi</span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-600">
                  Gizlilik ilkeleri gereği tüm fotoğraflar etkinlik tarihinden <strong>72 saat sonra sistemden kalıcı olarak silinir</strong>. Bu süre dolmadan önce Yönetici Panelindeki <strong>&ldquo;Tüm Fotoğrafları ZIP Olarak İndir&rdquo;</strong> butonunu kullanarak fotoğraflarınızı bilgisayarınıza kaydedebilirsiniz.
                </p>
              </div>

              {/* 3 ÖNEMLİ BAĞLANTI KARTI */}
              <div className="space-y-4">
                {/* 1. YÖNETİCİ PANELİ */}
                <div className="p-5 rounded-2xl border border-zinc-300 bg-white shadow-xs space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                      <Lock className="h-4 w-4 text-zinc-700" />
                      <span>Yönetici Paneli</span>
                    </span>
                    <span className="text-[11px] font-mono text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                      Şifreniz: {password}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-500">
                    Fotoğrafları onaylamak, albüm tasarımını düzenlemek ve fotoğrafları ZIP olarak indirmek için bu adresi kullanın:
                  </p>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 p-3 rounded-xl bg-zinc-50 border border-zinc-200 font-mono text-xs text-zinc-900 truncate select-all">
                      {origin ? `${origin}/${createdSlug}/admin` : `/${createdSlug}/admin`}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(`${origin || ""}/${createdSlug}/admin`, "admin")}
                      className="px-3.5 py-3 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-xs font-semibold text-zinc-700 flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                    >
                      {copiedAdminLink ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      <span>{copiedAdminLink ? "Kopyalandı" : "Kopyala"}</span>
                    </button>
                  </div>

                  <Link
                    href={`/${createdSlug}/admin`}
                    className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 transition-all shadow-sm"
                  >
                    <span>Yönetici Paneline Git</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* 2. MİSAFİR YÜKLEME SAYFASI */}
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                      <Camera className="h-4 w-4 text-zinc-700" />
                      <span>Misafir Fotoğraf Yükleme Bağlantısı</span>
                    </span>
                  </div>

                  <p className="text-xs text-zinc-500">
                    Davetlilerinizin telefonlarından fotoğraf yüklemesi için bu bağlantıyı veya QR kodunu paylaşın:
                  </p>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 p-3 rounded-xl bg-zinc-50 border border-zinc-200 font-mono text-xs text-zinc-900 truncate select-all">
                      {origin ? `${origin}/e/${createdSlug}` : `/e/${createdSlug}`}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(`${origin || ""}/e/${createdSlug}`, "guest")}
                      className="px-3.5 py-3 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-xs font-semibold text-zinc-700 flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                    >
                      {copiedGuestLink ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      <span>{copiedGuestLink ? "Kopyalandı" : "Kopyala"}</span>
                    </button>
                  </div>
                </div>

                {/* 3. CANLI PROJEKSİYON (SLIDESHOW) */}
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                      <Tv className="h-4 w-4 text-zinc-700" />
                      <span>Canlı Projeksiyon Ekranı</span>
                    </span>
                  </div>

                  <p className="text-xs text-zinc-500">
                    Düğün veya parti salonundaki dev ekrana, televizyona veya projeksiyona yansıtmak için:
                  </p>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 p-3 rounded-xl bg-zinc-50 border border-zinc-200 font-mono text-xs text-zinc-900 truncate select-all">
                      {origin ? `${origin}/e/${createdSlug}/slideshow` : `/e/${createdSlug}/slideshow`}
                    </div>
                    <a
                      href={`/e/${createdSlug}/slideshow`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold text-zinc-800 flex items-center gap-1.5 transition-all shrink-0"
                    >
                      <span>Ekranı Aç</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* QR KOD İNDİRME */}
              <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 rounded-xl bg-white border border-zinc-200 shadow-xs shrink-0">
                    <QRCodeSVG
                      value={origin ? `${origin}/e/${createdSlug}` : ""}
                      size={64}
                    />
                  </div>
                  <div className="space-y-0.5 text-left">
                    <p className="text-xs font-bold text-zinc-900">QR Kodunuz Hazır</p>
                    <p className="text-xs text-zinc-500">
                      Masa tabelalarına veya davetiyelere basmak için Yönetici Panelinden yüksek çözünürlüklü olarak indirebilirsiniz.
                    </p>
                  </div>
                </div>

                <Link
                  href="/guide"
                  target="_blank"
                  className="px-4 py-2.5 rounded-xl bg-white border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-all shrink-0 flex items-center gap-1.5 shadow-xs"
                >
                  <span>Masa Kartı Şablonlarını Gör</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
