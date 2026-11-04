"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PackageType } from "@/types";
import { slugify } from "@/utils/slugify";
import { QRCodeSVG } from "qrcode.react";
import { CANVA_TEMPLATES } from "@/utils/canvaLinks";
import TableCardStudio from "@/components/TableCardStudio";
import {
  Printer,
  Sparkles,
  QrCode,
  CheckCircle2,
  Lock,
  ArrowRight,
  Tv,
  Heart,
  Palette,
  FileText,
  ExternalLink,
  ShieldCheck,
  Calendar,
  MessageSquare,
  Copy,
  Check,
  Download,
  AlertTriangle,
  Clock,
  Layers,
  HelpCircle,
  Camera,
  X,
  Eye,
  Loader2,
} from "lucide-react";

function GuideContent() {
  const searchParams = useSearchParams();
  const initialKey = searchParams.get("key") || "";
  const initialPkg = (searchParams.get("pkg") as PackageType) || "wedding";
  const initialSlug = searchParams.get("slug") || "";
  const isPdfMode = searchParams.get("pdfMode") === "true";

  const [packageType, setPackageType] = useState<PackageType>(initialPkg);
  const [licenseKey, setLicenseKey] = useState(initialKey);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [origin, setOrigin] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedLicense, setCopiedLicense] = useState(false);
  const [previewCard, setPreviewCard] = useState<"wedding" | "party" | "gala" | "corporate" | null>(null);

  // Form State'leri
  const [eventName, setEventName] = useState("");
  const [eventSlug, setEventSlug] = useState(initialSlug);
  const [eventDate, setEventDate] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [welcomeNote, setWelcomeNote] = useState("");
  const [selectedThemeStyle, setSelectedThemeStyle] = useState("Pastel Adaçayı Yeşili & Keten (Pastel Sage)");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
    if (initialKey) setLicenseKey(initialKey);
    if (initialSlug) setEventSlug(initialSlug);
  }, [initialKey, initialSlug]);

  // İsim değişince slug'ı otomatik doldur (eğer manuel değiştirilmediyse)
  const handleNameChange = (name: string) => {
    setEventName(name);
    if (!initialSlug) {
      setEventSlug(slugify(name));
    }
  };

  // Yeni Benzersiz Lisans Anahtarı Üret (Her Etsy Müşterisi İçin Özel Sıfır Kod)
  const handleGenerateFreshLicense = async () => {
    setIsGeneratingKey(true);
    try {
      const res = await fetch("/api/licenses/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ package_type: packageType }),
      });
      const data = await res.json();
      if (res.ok && data.license) {
        setLicenseKey(data.license.license_key);
        setCopiedLicense(false);
      }
    } catch (err) {
      console.error("Lisans üretme hatası:", err);
    } finally {
      setIsGeneratingKey(false);
    }
  };

  const handleCopyLicense = () => {
    const keyToCopy = licenseKey || "WED-8D706E-2026";
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(keyToCopy);
    }
    setCopiedLicense(true);
  };

  const computedSlug = eventSlug || (eventName ? slugify(eventName) : "etkinlik-adiniz");
  const currentKey = licenseKey || "WED-8D706E-2026";
  const productionBase = origin || "https://etsy-event-photo-saas-production.up.railway.app";
  const fullCreateUrl = `${productionBase}/create?key=${encodeURIComponent(currentKey)}`;
  const fullAdminUrl = `${productionBase}/${computedSlug}/admin`;
  const fullGuestUrl = `${productionBase}/e/${computedSlug}`;
  const fullSlideshowUrl = `${productionBase}/e/${computedSlug}/slideshow`;

  // Müşteriye Gönderilecek PDF'i İndir
  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const url = `/api/guide/download-pdf?key=${encodeURIComponent(currentKey)}&pkg=${encodeURIComponent(packageType)}&slug=${encodeURIComponent(computedSlug)}`;
      const res = await fetch(url);
      if (!res.ok) {
        // Sunucu taraflı Chrome yoksa tarayıcı yazdırmasına düş
        window.print();
        return;
      }
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `Etsy_Siparis_Teslimat_Rehberi_${currentKey}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("PDF indirme hatası:", err);
      window.print();
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const copyAdminUrl = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(fullAdminUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className={`min-h-screen bg-[#faf8f5] text-[#2c2825] font-sans print:bg-white print:text-black ${isPdfMode ? "bg-white" : ""}`}>
      {/* Üst Navigasyon & Yazdır / PDF İndir Çubuğu (Yazdırmada ve PDF modunda Gizlenir) */}
      {!isPdfMode && (
        <header className="sticky top-0 z-30 bg-[#faf8f5]/90 backdrop-blur-md border-b border-[#e8e2d8] px-4 sm:px-6 py-3.5 print:hidden">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="text-xs font-bold tracking-wider uppercase text-[#73685c] hover:text-[#2c2825] transition-colors"
              >
                ← Ana Sayfa
              </Link>
              <span className="text-[#8c8072]">•</span>
              <span className="text-xs font-semibold text-[#8c8072] hidden sm:inline">
                Etsy Müşteri Teslimat & Kurulum Kılavuzu
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/delivery-pdf"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#d8cfc2] bg-white hover:bg-zinc-50 text-xs font-semibold text-[#2c2825] transition-all cursor-pointer"
                title="Etsy müşterisine teslim edilecek tek sayfalık PDF şablonunu aç"
              >
                <Eye className="h-3.5 w-3.5 text-zinc-600" />
                <span className="hidden sm:inline">Teslimat PDF'i</span>
              </Link>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer active:scale-98 disabled:opacity-50"
                title="Etsy alıcınıza göndereceğiniz 1 sayfalık interaktif PDF belgesini tek tıkla indirin"
              >
                {isDownloadingPdf ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>PDF Hazırlanıyor...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 text-white" />
                    <span>Etsy PDF İndir (.pdf)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#d8cfc2] bg-white hover:bg-[#f0eae1] text-[#2c2825] text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-98"
                title="Tarayıcıdan doğrudan yazdır"
              >
                <Printer className="h-4 w-4 text-[#73685c]" />
                <span className="hidden sm:inline">Yazdır</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Ana Belge Konteyneri (Genişletilmiş Boşluklar, Ferah 8px Hiyerarşisi) */}
      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-12 sm:space-y-16 print:p-0 print:max-w-none print:space-y-8">
        
        {/* BELGE BAŞLIĞI & TEŞEKKÜR */}
        <section className="text-center space-y-4 pb-8 border-b border-[#e8e2d8]">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f0eae1] text-[#73685c] text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="h-4 w-4 text-[#c49a6c]" />
            <span>Resmi Etsy Dijital Teslimat Belgesi</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#2c2825] tracking-tight leading-tight">
            Etkinlik Fotoğraf Albümü & QR Kod Kurulum Rehberi
          </h1>

          <p className="text-xs sm:text-base text-[#73685c] max-w-xl mx-auto leading-relaxed">
            Siparişiniz için teşekkür ederiz! Bu kılavuz ile canlı fotoğraf toplama platformunuzu 3 dakikada kurabilir, Canva masa tabelalarını düzenleyebilir ve davetlilerinizden unutulmaz kareler toplayabilirsiniz.
          </p>
        </section>

        {/* 1. BÖLÜM: SİPARİŞE ÖZEL LİSANS BİLGİSİ & AKTİVASYON */}
        <section className="p-7 sm:p-9 rounded-3xl bg-[#f5ede2] border border-[#e2d5c3] space-y-6 shadow-xs print:bg-white print:border-black/20">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#ebdcc8]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#73685c] flex items-center gap-2">
              <span className="h-5 w-5 rounded-full bg-[#2c2825] text-white flex items-center justify-center text-[10px]">1</span>
              <span>Aktivasyon & Sipariş Bilgileri</span>
            </span>
            <div className="flex items-center gap-2 print:hidden">
              <select
                value={packageType}
                onChange={(e) => setPackageType(e.target.value as PackageType)}
                className="text-xs font-semibold text-[#8c6b45] px-3 py-1.5 rounded-xl bg-[#ebdcc8] border border-[#d8cfc2] cursor-pointer"
              >
                <option value="starter">Başlangıç (50 Foto)</option>
                <option value="newyear">Yılbaşı & Parti</option>
                <option value="wedding">Düğün & Romantik</option>
                <option value="corporate">Kurumsal & Gala</option>
                <option value="mega_bundle">Mega Bundle VIP</option>
              </select>
              <button
                type="button"
                onClick={handleGenerateFreshLicense}
                disabled={isGeneratingKey}
                className="text-xs font-bold text-white px-3 py-1.5 rounded-xl bg-[#2c2825] hover:bg-[#453e39] transition-all cursor-pointer"
              >
                {isGeneratingKey ? "Üretiliyor..." : "Yeni Sıfır Lisans Üret"}
              </button>
            </div>
          </div>

          {/* ETSY MÜŞTERİSİNE GÖNDERİLECEK DİJİTAL BELGE KUTUSU (PDF İNDİRME) */}
          <div className="p-4 rounded-2xl bg-white border border-[#dfcbb3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs print:hidden">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-[#2c2825]">
                  Etsy Alıcısına Gönderilecek Dijital PDF Belgesi
                </span>
              </div>
              <p className="text-[11px] text-[#73685c]">
                Bu butona basarak alıcınıza teslim edeceğiniz, içinde tüm butonların çalıştığı PDF dosyasını indirebilirsiniz.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2c2825] hover:bg-[#453e39] text-white text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer disabled:opacity-50"
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                  <span>PDF Hazırlanıyor...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 text-amber-300" />
                  <span>Bu Lisans İçin PDF İndir</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
            {/* SOL SÜTUN: LİSANS KODU VE KOPYALAMA BUTONU */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#5c5348] uppercase tracking-wider block">
                Etsy Siparişinize Özel Lisans Kodunuz
              </label>

              <div className="flex items-center gap-2">
                <div className="flex-1 p-3.5 rounded-2xl bg-white border border-[#d8cfc2] font-mono text-base sm:text-lg font-bold text-[#2c2825] tracking-widest text-center shadow-xs select-all truncate print:border-black">
                  {currentKey}
                </div>
                <button
                  type="button"
                  onClick={handleCopyLicense}
                  className={`px-4 py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-xs print:hidden ${
                    copiedLicense
                      ? "bg-emerald-700 text-white"
                      : "bg-[#2c2825] text-white hover:bg-[#453e39]"
                  }`}
                >
                  {copiedLicense ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedLicense ? "Kopyalandı!" : "Kodu Kopyala"}</span>
                </button>
              </div>

              <p className="text-[11px] text-[#8c8072]">
                {copiedLicense ? (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>Lisans kopyalandı! Kurulum sihirbazına geçebilirsiniz.</span>
                  </span>
                ) : (
                  <span>* Kurulum sihirbazına geçmeden önce lisans kodunu kopyalayınız.</span>
                )}
              </p>
            </div>

            {/* SAĞ SÜTUN: KURULUM SİHİRBAZI BAŞLAT BUTONU (HEM EKRAN HEM PDF İÇİN AKTİF) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#5c5348] uppercase tracking-wider block">
                  Platform Kurulum Bağlantısı
                </label>
                {!copiedLicense && (
                  <span className="text-[10px] font-semibold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md print:hidden">
                    Önce Kodu Kopyalayınız
                  </span>
                )}
              </div>

              {/* Ekran Görünümü */}
              <div className="print:hidden">
                {copiedLicense ? (
                  <a
                    href={fullCreateUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full p-3.5 rounded-2xl bg-[#2c2825] text-white hover:bg-[#453e39] font-bold text-xs sm:text-sm text-center transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <span>Kurulum Sihirbazını Başlat</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleCopyLicense}
                    className="w-full p-3.5 rounded-2xl bg-[#e8e0d5] text-[#73685c] hover:bg-[#dfd5c7] hover:text-[#2c2825] font-bold text-xs sm:text-sm text-center transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    title="Kuruluma başlamak için önce lisans kodunu kopyalayınız"
                  >
                    <Lock className="h-4 w-4 opacity-60" />
                    <span>Önce Lisansı Kopyalayınız</span>
                  </button>
                )}
              </div>

              {/* PDF & Baskı Görünümü (Her Zaman Tıklanabilir Büyütülmüş Buton) */}
              <div className="hidden print:block">
                <a
                  href={fullCreateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full p-3.5 rounded-2xl bg-[#2c2825] text-white font-bold text-xs sm:text-sm text-center flex items-center justify-center gap-2 border-2 border-black"
                >
                  <span>👉 TIKLAYIN: Platform Kurulum Sihirbazını Başlat</span>
                  <ArrowRight className="h-4 w-4 text-amber-300" />
                </a>
              </div>

              <p className="text-[11px] text-[#8c8072]">
                * Lisans anahtarınız kurulum sihirbazına otomatik aktarılır.
              </p>
            </div>
          </div>
        </section>

        {/* 2. BÖLÜM: 72 SAAT SONRA OTOMATİK VERİ İMHASI (KVKK & GDPR KORUMASI) */}
        <section className="p-7 sm:p-9 rounded-3xl bg-[#fff4f2] border-2 border-[#f2c8c2] space-y-4 shadow-xs print:bg-white print:border-black/30">
          <div className="flex items-center gap-3 pb-3 border-b border-[#fadad5]">
            <div className="h-8 w-8 rounded-xl bg-[#ffdcd6] flex items-center justify-center text-[#d93829] shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#941d13]">
                2. Adım: 72 Saat Sonra Otomatik Veri İmhassı (KVKK & GDPR Politikası)
              </h2>
              <p className="text-xs text-[#73685c]">
                Davetlilerinizin gizliliğini korumak ve sunucularda sahipsiz veri bırakmamak için:
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#f5d0cc] text-xs text-[#5c5348] space-y-2.5">
            <p className="text-xs leading-relaxed">
              • <strong>72 Saatlik Saklama Süresi:</strong> Etkinlik anından itibaren yüklenen tüm fotoğraflar sistemimizde tam <strong>72 saat (3 gün)</strong> boyunca güvenle saklanır.
            </p>
            <p className="text-xs leading-relaxed">
              • <strong>Tek Tıkla ZIP Arşivleme:</strong> Etkinliğiniz bittiğinde 72 saat dolmadan önce Yönetici (Admin) Panelinize giriş yapıp <strong>&ldquo;Tüm Fotoğrafları ZIP Olarak İndir&rdquo;</strong> butonuna basarak tüm albümü orijinal kalitede bilgisayarınıza indiriniz.
            </p>
            <p className="text-xs leading-relaxed">
              • <strong>Kalıcı İmha:</strong> 72. saatin sonunda tüm görseller KVKK/GDPR gereği sunucularımızdan geri döndürülemez şekilde kalıcı olarak silinir.
            </p>
          </div>
        </section>

        {/* 3. BÖLÜM: YÖNETİCİ (ADMIN) PANELİNE NEREDEN GİRİLİR? (TAM LİNK & ERİŞİM REHBERİ) */}
        <section className="p-7 sm:p-9 rounded-3xl bg-[#faf2e6] border-2 border-[#dfcbb3] space-y-6 shadow-sm print:bg-white print:border-black/30">
          <div className="flex items-center gap-3 pb-3 border-b border-[#ebd7be]">
            <div className="h-8 w-8 rounded-xl bg-[#ebdcc8] flex items-center justify-center text-[#8c6b45] shrink-0">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#2c2825]">
                3. Adım: Yönetici (Admin) Panelinize Nereden ve Nasıl Girilir?
              </h2>
              <p className="text-xs text-[#73685c]">
                Fotoğrafları yönetmek, canlı slaytı açmak, rengi değiştirmek ve ZIP indirmek için:
              </p>
            </div>
          </div>

          {/* TAM LİNK GÖSTERİM KUTUSU */}
          <div className="p-5 rounded-2xl bg-white border-2 border-[#d8cfc2] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8c6b45] px-2.5 py-0.5 rounded-md bg-[#f5ede2]">
                Yönetici Paneli Doğrudan Tam Linkiniz
              </span>
              <span className="text-[10px] text-zinc-500 font-semibold">
                * Şifre korumalıdır (yalnızca size aittir)
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <a
                href={fullAdminUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 p-3.5 rounded-xl bg-[#faf8f5] border border-[#e2d5c3] font-mono text-xs sm:text-sm font-bold text-[#2c2825] break-all hover:underline"
              >
                {fullAdminUrl}
              </a>
              <a
                href={fullAdminUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-3 rounded-xl bg-[#2c2825] hover:bg-[#453e39] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shrink-0 print:border print:border-black"
              >
                <span>Yönetici Paneline Git</span>
                <ArrowRight className="h-4 w-4 text-amber-300" />
              </a>
              <button
                type="button"
                onClick={copyAdminUrl}
                className="px-4 py-3 rounded-xl border border-[#d8cfc2] bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 print:hidden"
              >
                {copiedLink ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                <span>{copiedLink ? "Kopyalandı!" : "Kopyala"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-[#e2d5c3] space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c6b45] px-2 py-0.5 rounded-md bg-[#f5ede2]">
                Alternatif Kolay Giriş: 🔒 İkonu
              </span>
              <p className="text-xs font-bold text-[#2c2825]">
                Misafir Sayfasındaki Kilit Simgesi
              </p>
              <p className="text-xs text-[#73685c] leading-relaxed">
                Misafirlerinizin fotoğraf yüklediği sayfanın sağ üst köşesindeki <strong>kilit (🔒)</strong> simgesine tıklayıp şifrenizi yazarak yönetici paneline her an doğrudan ulaşabilirsiniz.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#e2d5c3] space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c6b45] px-2 py-0.5 rounded-md bg-[#f5ede2]">
                Giriş Şifreniz
              </span>
              <p className="text-xs font-bold text-[#2c2825]">
                Kurulumda Belirlediğiniz Şifre
              </p>
              <p className="text-xs text-[#73685c] leading-relaxed">
                Etkinliğinizi açarken belirlediğiniz en az 4 karakterlik yönetici şifrenizle panel kilitlerini anında açarsınız.
              </p>
            </div>
          </div>

          {/* TEMANIZI İSTEDİĞİNİZ AN DEĞİŞTİRİN VURGUSU */}
          <div className="p-4 rounded-2xl bg-[#f0eae1] border border-[#dfd4c5] text-xs text-[#5c5348] space-y-2">
            <p className="font-bold text-[#2c2825] flex items-center gap-1.5 text-xs">
              <Palette className="h-4 w-4 text-[#8c6b45]" />
              <span>Temanızı ve Renklerinizi İstediğiniz An Değiştirebilirsiniz!</span>
            </p>
            <p className="text-xs leading-relaxed text-[#73685c]">
              Etkinliği kurduktan sonra tasarımınız kilitlenmez. Admin panelinize girip <strong>&ldquo;Tasarım & Tema&rdquo;</strong> sekmesinden renkleri, pastel paletleri, fontları ve karşılama mesajlarını düğün gününe kadar dilediğiniz zaman güncelleyebilirsiniz.
            </p>
          </div>
        </section>

        {/* 4. BÖLÜM: MASA KARTI, ALBÜM & DİJİTAL DAVETİYE STÜDYOSU (CANVA VE SİTE İÇİ BASKI) */}
        <section className="p-7 sm:p-9 rounded-3xl bg-white border border-[#e2d5c3] space-y-6 shadow-xs">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#f0eae1]">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-[#f5ede2] flex items-center justify-center text-[#8c6b45]">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-serif font-bold text-[#2c2825]">
                  4. Adım: Masa Kartı & Dijital Davetiye Stüdyosu
                </h2>
                <p className="text-xs text-[#73685c]">
                  Masalarınıza koyacağınız QR kod tabelalarını doğrudan sitemizden tasarlayın, yazdırın, dijital linkini WhatsApp ile misafirlerinize gönderin veya Canva&apos;da düzenleyin:
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#8c6b45] px-3 py-1 rounded-full bg-[#f5ede2]">
              19+ Hazır Konsept • 5 Farklı Boyut
            </span>
          </div>

          {/* SİTE İÇİ CANLI STÜDYO BİLEŞENİ */}
          <TableCardStudio
            slug="demo-dugun"
            initialTitle="Leyla & Can"
            initialDate="24.10.2026"
            isStandalone={true}
          />

          {/* CANVA ŞABLONLARI AÇIKLAMASI */}
          <div className="p-4 rounded-2xl bg-[#faf8f5] border border-[#e2d5c3] text-xs text-[#73685c] space-y-1">
            <span className="font-bold text-[#2c2825]">💡 Canva & Dijital Paylaşım Hakkında Bilgilendirme:</span>
            <p className="leading-relaxed">
              Müşterileriniz Canva hesabı olmasa bile yukarıdaki stüdyodan diledikleri temayı seçip <strong>&ldquo;Baskı Al / PDF Kaydet&rdquo;</strong> diyerek 5x7 inç, A5 veya A4 boyutlarında kusursuz vektörel çıktılar alabilirler. Ayrıca <strong>&ldquo;Dijital Kart Linkini Kopyala&rdquo;</strong> butonu ile oluşturulan bağlantıyı misafirlerine WhatsApp veya SMS ile gönderdiklerinde misafirler doğrudan telefonlarından canlı albüme fotoğraf yükleyebilirler.
            </p>
          </div>
        </section>

        {/* 5. BÖLÜM: CANLI PROJEKSİYON (SLIDESHOW) KURULUM REHBERİ */}
        <section className="p-7 sm:p-9 rounded-3xl bg-white border border-[#e2d5c3] space-y-5 shadow-xs">
          <div className="flex items-center gap-3 pb-3 border-b border-[#f0eae1]">
            <div className="h-8 w-8 rounded-xl bg-[#f5ede2] flex items-center justify-center text-[#8c6b45] shrink-0">
              <Tv className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#2c2825]">
                5. Adım: Canlı Projeksiyon & TV Slayt Ekranı Nasıl Başlatılır?
              </h2>
              <p className="text-xs text-[#73685c]">
                Salondaki dev ekrana canlı slayt akıtmak için 3 kolay adım:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#faf8f5] border border-[#e8e2d8] space-y-2">
              <span className="text-[10px] font-bold uppercase text-[#8c6b45]">1. Adım</span>
              <p className="text-xs font-bold text-[#2c2825]">Laptopu Ekrana Bağlayın</p>
              <p className="text-xs text-[#73685c] leading-relaxed">
                Bir dizüstü bilgisayarı salondaki projeksiyona veya televizyona HDMI kablosuyla bağlayın.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#faf8f5] border border-[#e8e2d8] space-y-2.5">
              <span className="text-[10px] font-bold uppercase text-[#8c6b45]">2. Adım</span>
              <p className="text-xs font-bold text-[#2c2825]">Slayt Linkini Açın</p>
              <p className="text-xs text-[#73685c] leading-relaxed">
                Tarayıcıda Canlı Projeksiyon bağlantınızı açın ve klavyeden <strong>F11 (Tam Ekran)</strong> tuşuna basın.
              </p>
              <a
                href={fullSlideshowUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2c2825] hover:bg-[#453e39] text-white text-[11px] font-bold transition-all print:border print:border-black"
              >
                <Tv className="h-3 w-3 text-amber-300" />
                <span>Projeksiyonu Başlat</span>
                <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            <div className="p-4 rounded-2xl bg-[#faf8f5] border border-[#e8e2d8] space-y-2">
              <span className="text-[10px] font-bold uppercase text-[#8c6b45]">3. Adım</span>
              <p className="text-xs font-bold text-[#2c2825]">Canlı Akışın Keyfini Çıkarın</p>
              <p className="text-xs text-[#73685c] leading-relaxed">
                Misafirler masalarından fotoğraf yükledikçe dev ekranda animasyonlarla anında yayınlanır!
              </p>
            </div>
          </div>
        </section>

        {/* 6. BÖLÜM: DOLDURULABİLİR ETKİNLİK PLANLAMA FORMU */}
        <section className="p-7 sm:p-9 rounded-3xl bg-white border border-[#e2d5c3] space-y-6 shadow-xs">
          <div className="border-b border-[#f0eae1] pb-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#2c2825] flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#8c6b45]" />
              <span>Etkinlik Planlama & Hazırlık Notları</span>
            </h2>
            <p className="text-xs text-[#73685c]">
              Sistemi kurmadan önce bilgilerinizi bu forma not alabilir veya çıktısını alıp doldurabilirsiniz.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#5c5348] flex items-center gap-1.5">
                <Heart className="h-3.5 w-3.5 text-[#c49a6c]" />
                <span>Etkinlik / Çift Adı</span>
              </label>
              <input
                type="text"
                placeholder="Örn: Leyla & Can Düğünü"
                value={eventName}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full rounded-xl border border-[#d8cfc2] px-3.5 py-2.5 text-xs text-[#2c2825] placeholder-[#a69c8f] focus:outline-none focus:border-[#8c6b45] bg-[#faf8f5]/50 print:border-black/30 print:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#5c5348] flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#c49a6c]" />
                <span>Etkinlik Tarihi</span>
              </label>
              <input
                type="text"
                placeholder="Örn: 24 Ekim 2026"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-[#d8cfc2] px-3.5 py-2.5 text-xs text-[#2c2825] placeholder-[#a69c8f] focus:outline-none focus:border-[#8c6b45] bg-[#faf8f5]/50 print:border-black/30 print:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#5c5348] flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#c49a6c]" />
                <span>Yönetici Şifreniz (Admin Password)</span>
              </label>
              <input
                type="text"
                placeholder="Örn: Dugun2026*"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full rounded-xl border border-[#d8cfc2] px-3.5 py-2.5 text-xs text-[#2c2825] placeholder-[#a69c8f] focus:outline-none focus:border-[#8c6b45] bg-[#faf8f5]/50 print:border-black/30 print:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#5c5348] flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-[#c49a6c]" />
                <span>Tercih Edilen Renk / Konsept</span>
              </label>
              <select
                value={selectedThemeStyle}
                onChange={(e) => setSelectedThemeStyle(e.target.value)}
                className="w-full rounded-xl border border-[#d8cfc2] px-3.5 py-2.5 text-xs text-[#2c2825] focus:outline-none focus:border-[#8c6b45] bg-[#faf8f5]/50 print:border-black/30 print:bg-white cursor-pointer"
              >
                <option>Pastel Adaçayı Yeşili & Keten (Pastel Sage)</option>
                <option>Pastel Şeftali & Vanilya (Pastel Peach)</option>
                <option>Lüks Şampanya Altını (Pastel Gold)</option>
                <option>Pastel Toz Mavi & Kış Güneşi (Powder Blue)</option>
                <option>Zarif Romantik Gül & Kaşmir (Dusty Rose)</option>
                <option>Minimalist İnci & Antrasit (Pearl Slate)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#5c5348] flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-[#c49a6c]" />
              <span>Misafirlere Özel Karşılama Notu</span>
            </label>
            <input
              type="text"
              placeholder="Örn: Bu mutlu günümüzden yakaladığınız en tatlı kareleri bizimle paylaşın!"
              value={welcomeNote}
              onChange={(e) => setWelcomeNote(e.target.value)}
              className="w-full rounded-xl border border-[#d8cfc2] px-3.5 py-2.5 text-xs text-[#2c2825] placeholder-[#a69c8f] focus:outline-none focus:border-[#8c6b45] bg-[#faf8f5]/50 print:border-black/30 print:bg-white"
            />
          </div>
        </section>

        {/* 7. BÖLÜM: SIKÇA SORULAN SORULAR & SİSTEM ÖZELLİKLERİ */}
        <section className="p-7 sm:p-9 rounded-3xl border border-[#e8e2d8] space-y-4 bg-white text-xs text-[#73685c]">
          <h3 className="font-bold text-sm text-[#2c2825] flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#8c6b45]" />
            <span>Kusursuz Bir Etkinlik İçin Bilinmesi Gerekenler</span>
          </h3>
          <ul className="space-y-2 list-disc list-inside text-xs leading-relaxed">
            <li><strong>Uygulama İndirmek Yok:</strong> Misafirlerinizin herhangi bir mobil uygulama indirmesine veya kayıt olmasına gerek yoktur; doğrudan kamera ile QR kodu okuturlar.</li>
            <li><strong>WebP Formatı ile Yıldırım Hızında:</strong> Fotoğraflar cihazda otomatik optimize edilerek anında yüklenir, misafirlerin internet paketini tüketmez.</li>
            <li><strong>Fotoğraf Kaldırma (Takedown) Güvencesi:</strong> Bir davetli istemediği bir fotoğrafı görürse galeri modalındaki &ldquo;Kaldır / Bildir&rdquo; butonuna basarak anında canlı yayından kaldırtabilir.</li>
            <li><strong>72 Saat İçinde ZIP İndirme:</strong> Etkinliğiniz bittiğinde 72 saat dolmadan önce Admin Paneline girip tüm fotoğrafları tek tıkla bilgisayarınıza arşivlemeyi unutmayınız.</li>
            <li><strong>Etsy Satıcı Desteği:</strong> Herhangi bir sorunuz veya özel isteğiniz olursa Etsy mesaj kutumuzdan bize dilediğiniz an 7/24 ulaşabilirsiniz.</li>
          </ul>
        </section>

        {/* Belge Alt Bilgisi */}
        <footer className="text-center text-xs text-[#a69c8f] pt-6 border-t border-[#e8e2d8]">
          <p>© 2026 Event Live Photo Platform. Etsy Siparişleri İçin Özel Olarak Hazırlanmıştır.</p>
        </footer>

        {/* CANLI MASA KARTI BASKI & ÖNİZLEME MODALI */}
        {previewCard && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 print:p-0 print:bg-white print:static">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 print:shadow-none print:p-0 print:border-none">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3 print:hidden">
                <span className="text-xs font-bold text-zinc-900">
                  {previewCard === "wedding"
                    ? "Düğün Masa Kartı (5x7 inç)"
                    : previewCard === "party"
                    ? "Parti Masa Kartı (A5)"
                    : previewCard === "corporate"
                    ? "Sade Kurumsal Zirve Panosu (A4 / A5)"
                    : "Gala Karşılama Panosu (A4)"}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewCard(null)}
                  className="p-1 rounded-lg hover:bg-zinc-100 text-zinc-400 hover:text-zinc-900 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* FİZİKSEL BASKI KARTI ŞABLONU */}
              <div
                className={`p-8 rounded-2xl text-center space-y-4 print:border-2 ${
                  previewCard === "corporate"
                    ? "border-2 border-zinc-900 bg-white text-zinc-950 font-sans shadow-xs"
                    : previewCard === "wedding"
                    ? "border-4 border-[#d8cfc2] bg-[#faf8f5] text-[#2c2825]"
                    : previewCard === "party"
                    ? "border-4 border-[#f5d0cc] bg-[#faf5f0] text-[#382923]"
                    : "border-4 border-[#d0e0ec] bg-[#f0f5f9] text-[#1d2933]"
                }`}
              >
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-widest opacity-70">
                    {previewCard === "corporate" ? "Etkinlik Canlı Fotoğraf Paylaşımı" : "Masamızdan Bir Kare Paylaşın"}
                  </p>
                  <h3 className={`text-2xl font-bold leading-tight ${previewCard === "corporate" ? "font-sans tracking-tight" : "font-serif"}`}>
                    {eventName || (previewCard === "corporate" ? "2026 Şirket Yıllık Zirvesi" : "Leyla & Can Düğünü")}
                  </h3>
                  {eventDate && (
                    <p className="text-xs opacity-75 font-medium">
                      {previewCard === "corporate" ? eventDate : `📅 ${eventDate}`}
                    </p>
                  )}
                </div>

                <div className="p-4 bg-white rounded-2xl shadow-sm inline-block mx-auto border border-zinc-200">
                  <QRCodeSVG value={fullGuestUrl} size={150} />
                </div>

                <div className="space-y-1 text-xs opacity-85 leading-relaxed max-w-xs mx-auto">
                  <p className="font-bold">Nasıl Fotoğraf Yüklenir?</p>
                  <p className="text-[11px]">1. Telefonunuzun kamerasını açın</p>
                  <p className="text-[11px]">2. QR kodu okutun</p>
                  <p className="text-[11px]">3. Çektiğiniz fotoğrafları doğrudan yükleyin</p>
                  <p className="text-[9px] opacity-60 pt-1">* Uygulama indirmeye gerek yoktur.</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 print:hidden">
                <button
                  type="button"
                  onClick={() => setPreviewCard(null)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                >
                  Kapat
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Printer className="h-4 w-4 text-amber-300" />
                  <span>Bu Kartı Yazdır / PDF İndir</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function GuidePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-zinc-400">Yükleniyor...</div>}>
      <GuideContent />
    </Suspense>
  );
}
