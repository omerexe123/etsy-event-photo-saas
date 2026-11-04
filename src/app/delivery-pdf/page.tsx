"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Printer,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  Download,
  Loader2,
  BookmarkCheck,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";

export default function DeliveryPdfPage() {
  const [isDownloading, setIsDownloading] = useState(false);
  const fullCreateUrl = "https://etsy-event-photo-saas-production.up.railway.app/create";

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      const res = await fetch("/api/guide/download-pdf");
      if (!res.ok) {
        // Doğrudan static dosyayı indir, yazdırma penceresi açma!
        const a = document.createElement("a");
        a.href = "/docs/Etsy_Siparis_Teslimat_Rehberi.pdf";
        a.download = "Etsy_Siparis_Teslimat_ve_Kullanim_Rehberi.pdf";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = "Etsy_Siparis_Teslimat_ve_Kullanim_Rehberi.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    } catch {
      // Hata durumunda da doğrudan static PDF dosyasını indir
      const a = document.createElement("a");
      a.href = "/docs/Etsy_Siparis_Teslimat_Rehberi.pdf";
      a.download = "Etsy_Siparis_Teslimat_ve_Kullanim_Rehberi.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#2c2825] font-sans flex flex-col justify-between print:bg-white print:text-black">
      {/* Yazdırma & Sayfa Bölme Stilleri */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @media print {
              @page {
                size: A4 portrait;
                margin: 12mm 15mm;
              }
              body {
                background: #ffffff !important;
                color: #000000 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              .pdf-page-container {
                page-break-after: always !important;
                break-after: page !important;
                min-height: 270mm !important;
                box-shadow: none !important;
                border: none !important;
                border-radius: 0 !important;
                padding: 0 !important;
                margin: 0 !important;
              }
              .pdf-page-container:last-child {
                page-break-after: avoid !important;
                break-after: avoid !important;
              }
              .no-print {
                display: none !important;
              }
            }
          `,
        }}
      />

      {/* Üst İndirme & Yazdırma Çubuğu (Yazdırmada ve PDF'te Gizlenir) */}
      <header className="sticky top-0 z-30 bg-[#faf8f5]/90 backdrop-blur-md border-b border-[#e8e2d8] px-4 py-3 print:hidden">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link
              href="/guide"
              className="text-xs font-bold text-[#73685c] hover:text-[#2c2825]"
            >
              ← Kılavuz Merkezi
            </Link>
            <span className="text-[#8c8072]">•</span>
            <span className="text-xs font-semibold text-[#8c8072]">
              Etsy Listing Dijital Teslimat Belgesi (2 Sayfa)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2c2825] hover:bg-[#453e39] text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-300" />
                  <span>PDF Hazırlanıyor...</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5 text-amber-300" />
                  <span>PDF İndir (.pdf)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#d8cfc2] bg-white hover:bg-zinc-50 text-xs font-semibold text-[#2c2825] transition-all cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-zinc-500" />
              <span>Yazdır</span>
            </button>
          </div>
        </div>
      </header>

      {/* ANA İÇERİK: 2 SAYFALIK DÖKÜMAN */}
      <main className="max-w-4xl w-full mx-auto p-4 sm:p-8 flex-1 flex flex-col gap-10 print:p-0 print:gap-0 print:max-w-none print:w-full">
        {/* ========================================================================= */}
        {/* 1. SAYFA: HIZLI BAŞLANGIÇ & DİJİTAL SİPARİŞ TESLİMATI */}
        {/* ========================================================================= */}
        <div className="pdf-page-container rounded-3xl bg-white border border-[#e2d5c3] p-8 sm:p-10 flex flex-col justify-between shadow-lg print:shadow-none print:border-none print:p-0">
          <div className="space-y-6">
            {/* Üst Başlık & Karşılama */}
            <div className="text-center space-y-2 border-b border-[#f0eae1] pb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5ede2] text-[#8c6b45] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="h-4 w-4" />
                <span>Siparişiniz İçin Teşekkür Ederiz</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-sans font-bold text-[#2c2825] tracking-tight">
                Canlı Fotoğraf Albümü & QR Kod Kurulum Rehberi
              </h1>

              <p className="text-sm sm:text-base text-[#5a524a] max-w-xl mx-auto leading-relaxed">
                Platformunuzu aşağıdaki 3 kolay adımı takip ederek 2 dakikada başlatabilirsiniz:
              </p>
            </div>

            {/* 3 Hızlı Özet Adımı (KUTUSUZ, DÜZ LİSTE, NORMAL YAZI BOYUTU) */}
            <div className="space-y-5 py-2">
              {/* 1. Adım */}
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-[#2c2825] text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[#2c2825]">
                    1. Adım: Kurulum Sihirbazını Başlatın
                  </h3>
                  <p className="text-sm text-[#5a524a] leading-relaxed">
                    Aşağıdaki butona tıklayarak kurulum sihirbazını açın. Etsy sipariş numaranızı ve adınızı girerek lisans anahtarınızı alın ve etkinliğinizi oluşturun.
                  </p>
                </div>
              </div>

              {/* 2. Adım */}
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-[#2c2825] text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[#2c2825]">
                    2. Adım: QR Kodlu Masa Kartlarını Edinin
                  </h3>
                  <p className="text-sm text-[#5a524a] leading-relaxed">
                    Yönetim panelinizden masalarınıza koyacağınız QR kodlu standları yazdırın veya dijital davetiye linkinizi WhatsApp ve SMS ile misafirlerinize gönderin.
                  </p>
                </div>
              </div>

              {/* 3. Adım */}
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-[#2c2825] text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[#2c2825]">
                    3. Adım: Fotoğrafları Toplayın & Arşivleyin
                  </h3>
                  <p className="text-sm text-[#5a524a] leading-relaxed">
                    Davetlileriniz uygulama indirmeden tek tıkla fotoğraf yüklesin. Dilerseniz salondaki televizyona canlı yansıtın. Etkinlik bitiminde tüm fotoğrafları tek tıkla ZIP olarak indirin.
                  </p>
                </div>
              </div>
            </div>

            {/* 72 Saat Silinme Uyarısı (Butonun Hemen Üstünde) */}
            <div className="p-4 rounded-2xl bg-[#fff4f2] border border-[#f5d0cc] text-center">
              <p className="text-sm font-semibold text-[#941d13] leading-relaxed flex items-center justify-center gap-2 flex-wrap">
                <Clock className="h-4 w-4 shrink-0" />
                <span>
                  <strong>72 Saatlik Otomatik Veri İmhası:</strong> Davetlilerinizin gizliliği gereği tüm fotoğraflar etkinlikten 72 saat sonra sistemimizden kalıcı olarak silinir. Etkinlik bitiminde yönetim panelinizden tüm albümü tek tıkla ZIP olarak bilgisayarınıza indiriniz.
                </span>
              </p>
            </div>

            {/* Dev Buton: Kurulum Sihirbazını Başlat */}
            <div className="pt-1">
              <a
                href={fullCreateUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-4 px-6 rounded-2xl bg-[#2c2825] hover:bg-[#453e39] text-white font-bold text-base text-center flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] border-2 border-[#2c2825] print:bg-[#2c2825] print:text-white"
              >
                <span>👉 KURULUM SİHİRBAZINI BAŞLAT</span>
                <ArrowRight className="h-5 w-5 text-amber-300" />
              </a>
            </div>

            {/* KVKK Uyarısı (Butonun Hemen Altında) */}
            <div className="text-center pt-2 border-t border-[#f0eae1]">
              <p className="text-xs sm:text-sm text-[#5a524a] leading-relaxed flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>KVKK & GDPR Güvencesi:</strong> Fotoğraflarınız ve kişisel verileriniz sunucularımızda şifreli saklanır, üçüncü şahıslarla asla paylaşılmaz.
                </span>
              </p>
            </div>
          </div>

          {/* Sayfa 1 Alt Sayfa Göstergesi */}
          <div className="pt-4 border-t border-[#f0eae1] flex items-center justify-between text-xs text-[#8c8072]">
            <span>Sayfa 1 / 2 • Dijital Teslimat Belgesi</span>
            <span className="font-semibold text-[#2c2825]">
              Detaylı Akış ve Yönetim Paneli Rehberi İçin Sayfayı Çeviriniz ↓
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. SAYFA: DETAYLI KURULUM, PANEL YÖNETİMİ & ETKİNLİK AKIŞI */}
        {/* ========================================================================= */}
        <div className="pdf-page-container rounded-3xl bg-white border border-[#e2d5c3] p-8 sm:p-10 flex flex-col justify-between shadow-lg print:shadow-none print:border-none print:p-0">
          <div className="space-y-5">
            {/* Sayfa 2 Başlık */}
            <div className="text-center space-y-1.5 border-b border-[#f0eae1] pb-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef4ff] text-[#2563eb] text-xs font-bold uppercase tracking-wider">
                <BookmarkCheck className="h-4 w-4" />
                <span>Eksiksiz Yönetim & Kullanım Rehberi</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-sans font-bold text-[#2c2825] tracking-tight">
                Adım Adım Kurulum, Yönetim Paneli & Etkinlik Akışı
              </h2>

              <p className="text-sm text-[#5a524a] max-w-xl mx-auto leading-relaxed">
                Etkinliğinizi baştan sona kusursuz yönetmeniz için bilmeniz gereken tüm detaylar:
              </p>
            </div>

            {/* 6 Ayrıntılı Adım (KUTUSUZ, DÜZ LİSTE, ALT ALTA SIRALI, NORMAL YAZI BOYUTU) */}
            <div className="space-y-4 py-1">
              {/* Adım 1: Lisans ve Giriş */}
              <div className="flex items-start gap-3.5">
                <span className="h-7 w-7 rounded-full bg-[#2c2825] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#2c2825]">
                    1. Lisansınızı Alın & Kopyalayın
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5a524a] leading-relaxed">
                    Sihirbazda <strong>Etsy Sipariş Numaranızı</strong> ve adınızı girin. Sistem size özel lisansı üretecektir. <strong>&ldquo;Kodu Kopyala&rdquo;</strong> butonuna basıp kodu panoya almadan sonraki adıma geçilmez.
                  </p>
                </div>
              </div>

              {/* Adım 2: Yönetim Paneli Linki */}
              <div className="flex items-start gap-3.5">
                <span className="h-7 w-7 rounded-full bg-[#2c2825] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#2c2825]">
                    2. Yönetim Linkinizi Kaydedin
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5a524a] leading-relaxed">
                    Etkinlik adınız &ldquo;Leyla ve Ali&rdquo; ise yönetim linkiniz doğrudan <strong>etsy-event-photo-saas-production.up.railway.app/leylaveali/admin</strong> olur. Bu linki mutlaka <strong>yer imlerine ekleyin</strong> ve belirlediğiniz şifreyi not alın.
                  </p>
                </div>
              </div>

              {/* Adım 3: Masa Kartları & QR Kod */}
              <div className="flex items-start gap-3.5">
                <span className="h-7 w-7 rounded-full bg-[#2c2825] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#2c2825]">
                    3. Masa Kartları & QR Kodlar
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5a524a] leading-relaxed">
                    Yönetim panelinizden hazır PDF masa kartlarını indirin veya Canva bağlantısıyla kendi renklerinize göre düzenleyip çıktısını alın. Masalara koyun; misafirler kamerayla okutup anında fotoğraf yüklesin.
                  </p>
                </div>
              </div>

              {/* Adım 4: Canlı Slayt & TV */}
              <div className="flex items-start gap-3.5">
                <span className="h-7 w-7 rounded-full bg-[#2c2825] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  4
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#2c2825]">
                    4. Canlı Slayt Gösterisi (TV / Projeksiyon)
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5a524a] leading-relaxed">
                    Düğün veya salon televizyonuna bilgisayarınızı bağlayın. Yönetim panelinizdeki <strong>&ldquo;Canlı Slayt&rdquo;</strong> butonuna tıklayın. Yüklenen fotoğraflar dev ekranda şık efektlerle canlı aksın.
                  </p>
                </div>
              </div>

              {/* Adım 5: Canlı Moderasyon & Silme */}
              <div className="flex items-start gap-3.5">
                <span className="h-7 w-7 rounded-full bg-[#2c2825] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  5
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#2c2825]">
                    5. Fotoğraf Moderasyonu & Silme
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5a524a] leading-relaxed">
                    Yönetim panelinizden yüklenen fotoğrafları gerçek zamanlı takip edebilirsiniz. Uygunsuz, bulanık veya istemediğiniz fotoğrafları tek tıkla galeriden ve slayttan kalıcı olarak silebilirsiniz.
                  </p>
                </div>
              </div>

              {/* Adım 6: 72 Saat Kuralı & Arşiv İndirme */}
              <div className="flex items-start gap-3.5">
                <span className="h-7 w-7 rounded-full bg-[#2c2825] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  6
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#2c2825]">
                    6. Tüm Albümü ZIP Olarak İndirin
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5a524a] leading-relaxed">
                    Etkinlik bittiğinde panelden <strong>&ldquo;Tüm Albümü ZIP İndir&rdquo;</strong> butonuna tıklayıp orijinal çözünürlükteki fotoğrafları kaydedin. <strong>72 saat sonra sistem fotoğrafları otomatik imha eder.</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Etsy 7/24 Destek & İletişim Kutusu */}
            <div className="p-3.5 rounded-2xl bg-[#f5ede2] border border-[#e2d5c3] flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-full bg-[#8c6b45] text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#2c2825]">
                    Etsy 7/24 Mesaj & Teknik Destek
                  </h4>
                  <p className="text-xs text-[#73685c]">
                    Herhangi bir sorun, özel şablon talebi veya sorularınız için Etsy mağazamızdan bize dilediğiniz an yazabilirsiniz.
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-bold text-[#8c6b45] bg-white px-3 py-1.5 rounded-xl border border-[#e2d5c3]">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>7/24 Hızlı Yanıt</span>
              </div>
            </div>
          </div>

          {/* Sayfa 2 Alt Sayfa Göstergesi */}
          <div className="pt-4 border-t border-[#f0eae1] flex items-center justify-between text-xs text-[#8c8072]">
            <span>Sayfa 2 / 2 • Detaylı Kullanım Kılavuzu</span>
            <span className="font-semibold text-[#2c2825]">
              Canlı Etkinlik & Düğün Fotoğraf Platformu
            </span>
          </div>
        </div>
      </main>

      {/* Alt Bilgi (Ekranda görünür, yazdırmada gizlenir) */}
      <footer className="w-full py-4 text-center text-xs text-[#a69c8f] border-t border-[#e8e2d8] print:hidden">
        <p>© 2026 Canlı Etkinlik Fotoğraf Platformu • Etsy Dijital Teslimat Belgesi</p>
      </footer>
    </div>
  );
}
