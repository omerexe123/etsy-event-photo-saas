import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SnapMoments - Özel Günler & Düğün Canlı Fotoğraf Albümü",
  description:
    "Misafirleriniz QR kod okutarak yüksek kaliteli fotoğraflarını anında canlı galeriye yüklesin. Özel tasarım, anlık akış ve tek tıkla ZIP indirme.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className="h-full antialiased light">
      <body className="min-h-full flex flex-col bg-white text-zinc-900 selection:bg-amber-100 selection:text-amber-900">
        {children}
      </body>
    </html>
  );
}
