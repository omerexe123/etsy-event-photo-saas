"use client";

import { useRef, useState, useEffect } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Copy, Check, ExternalLink, Printer, Sparkles } from "lucide-react";

interface QrCodeCardProps {
  slug: string;
  title: string;
}

export default function QrCodeCard({ slug, title }: QrCodeCardProps) {
  const [copied, setCopied] = useState(false);
  const [guestUrl, setGuestUrl] = useState("");
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setGuestUrl(`${window.location.origin}/e/${slug}`);
    }
  }, [slug]);

  const copyToClipboard = async () => {
    if (!guestUrl) return;
    try {
      await navigator.clipboard.writeText(guestUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Kopyalama başarısız:", err);
    }
  };

  const downloadQrCode = () => {
    if (!qrRef.current) return;
    const canvas = qrRef.current.querySelector("canvas");
    if (!canvas) return;

    const image = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = image;
    link.download = `${slug}-qr-kod.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-9 shadow-lg shadow-zinc-200/50">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Sol Kolon: QR Görseli */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-7 rounded-3xl bg-zinc-50 border border-zinc-200 relative overflow-hidden group">
            <div className="p-5 bg-white rounded-3xl shadow-lg border border-zinc-200/80 flex items-center justify-center transition-transform hover:scale-105 duration-300">
              <div ref={qrRef}>
                <QRCodeCanvas
                  value={guestUrl || `https://etsy-event-photo-saas-production.up.railway.app/e/${slug}`}
                  size={230}
                  level="H"
                  includeMargin={true}
                />
              </div>
            </div>
            <p className="mt-4 text-xs text-zinc-500 font-medium text-center flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              <span>Tüm akıllı telefon kameralarıyla %100 uyumludur</span>
            </p>
          </div>

          {/* Sağ Kolon: Bilgiler ve Butonlar */}
          <div className="lg:col-span-7 flex flex-col space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
                Canlı ve Aktif
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
                Misafirler İçin Yüksek Çözünürlüklü QR Kod
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed mt-1.5">
                Bu QR kodu düğün masalarına, karşılama standlarına veya davetiyelere yerleştirin.
                Misafirler kamerayı açtıkları an herhangi bir uygulama indirmeden albümünüze katılır.
              </p>
            </div>

            {/* URL Gösterim Kutusu */}
            <div className="flex items-center gap-2 rounded-2xl bg-zinc-50 border border-zinc-200 p-2.5">
              <input
                type="text"
                readOnly
                value={guestUrl}
                className="w-full bg-transparent px-3 text-xs sm:text-sm text-zinc-700 font-mono outline-none truncate select-all"
              />
              <button
                type="button"
                onClick={copyToClipboard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-zinc-200 px-3.5 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:text-black transition-all active:scale-95 shrink-0 shadow-xs"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Kopyala</span>
                  </>
                )}
              </button>
            </div>

            {/* Butonlar */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={downloadQrCode}
                className="inline-flex items-center gap-2 rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-bold text-white shadow-md shadow-zinc-900/10 hover:bg-zinc-800 active:scale-95 transition-all"
              >
                <Download className="h-4 w-4 text-amber-400" />
                <span>QR Kodu İndir (PNG)</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm font-bold text-zinc-700 hover:bg-zinc-50 hover:text-black transition-all active:scale-95 shadow-xs"
              >
                <Printer className="h-4 w-4" />
                <span>Masa Kartı Yazdır</span>
              </button>

              <a
                href={guestUrl || `/e/${slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-black transition-all"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Sayfayı Canlı Gör</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Yazdırma Şablonu (Masa Kartı) */}
      <div className="hidden print:block p-12 text-center text-black bg-white rounded-3xl border-2 border-black max-w-lg mx-auto">
        <h1 className="text-4xl font-serif font-bold mb-3">{title}</h1>
        <p className="text-lg text-gray-700 mb-8 font-sans">
          Bu unutulmaz günde çektiğiniz tüm kareleri canlı albümümüze ekleyin!
        </p>
        <div className="inline-block p-6 border-4 border-black rounded-3xl mb-6 shadow-xl">
          <QRCodeCanvas value={guestUrl || `https://etsy-event-photo-saas-production.up.railway.app/e/${slug}`} size={300} level="H" />
        </div>
        <p className="text-base font-bold text-gray-900 font-sans">
          Kameranızı açıp QR kodu okutun
        </p>
        <p className="text-xs text-gray-500 font-mono mt-2">{guestUrl}</p>
      </div>
    </div>
  );
}
