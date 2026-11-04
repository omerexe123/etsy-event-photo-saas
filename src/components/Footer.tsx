import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-200 bg-zinc-50/80 py-8 text-center text-xs text-zinc-500">
      <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 text-zinc-600 font-medium">
          <span>SnapMoments • Canlı Etkinlik Fotoğraf Platformu</span>
        </div>
        <div className="flex items-center gap-4 text-zinc-500">
          <Link href="/create" className="hover:text-zinc-900 transition-colors font-medium">
            Yeni Etkinlik
          </Link>
          <span>•</span>
          <span className="flex items-center gap-1 text-zinc-600">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Tüm Etkinlikler İçin Canlı Galeri
          </span>
        </div>
      </div>
    </footer>
  );
}
