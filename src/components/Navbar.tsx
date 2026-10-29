"use client";

import Link from "next/link";
import { Camera, PlusCircle, Sparkles } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/90 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-zinc-900 transition-all duration-200 hover:text-black"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform duration-200 text-white">
            <Camera className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-lg sm:text-xl flex items-center gap-2 text-zinc-900">
              SnapMoments
              <span className="hidden sm:inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
                PRO
              </span>
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-2xl bg-zinc-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-zinc-900/10 hover:bg-zinc-800 active:scale-95 transition-all"
          >
            <PlusCircle className="h-4 w-4 text-amber-400" />
            <span>Etkinlik Oluştur</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
