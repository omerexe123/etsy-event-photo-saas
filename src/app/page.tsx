import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowRight, QrCode, Upload, Download } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-900">
      <Navbar />

      <main className="flex-1 flex flex-col justify-center items-center px-4 py-16 sm:py-24 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-900 leading-[1.15]">
            Etkinliğinizin Canlı{" "}
            <span className="bg-gradient-to-r from-amber-600 via-rose-500 to-indigo-600 bg-clip-text text-transparent">
              Fotoğraf Albümü
            </span>
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 max-w-lg mx-auto leading-relaxed">
            Misafirleriniz masadaki QR kodu okutup anında fotoğraf yüklesin. Uygulama indirmek yok. Tek tıkla tüm arşivi ZIP indirin.
          </p>

          <div className="pt-2">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-2xl bg-zinc-900 px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-md hover:bg-zinc-800 active:scale-95 transition-all"
            >
              <span>Hemen Başlat</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* 3 Küçük Minimal Adım */}
          <div className="grid grid-cols-3 gap-3 pt-12 max-w-md mx-auto text-center border-t border-zinc-100">
            <div className="space-y-1">
              <QrCode className="h-5 w-5 mx-auto text-zinc-700" />
              <p className="text-xs font-semibold text-zinc-900">1. QR Kodu Koy</p>
            </div>
            <div className="space-y-1">
              <Upload className="h-5 w-5 mx-auto text-zinc-700" />
              <p className="text-xs font-semibold text-zinc-900">2. Fotoğraflar Aksın</p>
            </div>
            <div className="space-y-1">
              <Download className="h-5 w-5 mx-auto text-zinc-700" />
              <p className="text-xs font-semibold text-zinc-900">3. ZIP Olarak İndir</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
