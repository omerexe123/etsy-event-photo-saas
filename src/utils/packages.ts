import { PackageType } from "@/types";

export interface PackageConfig {
  id: PackageType;
  name: string;
  badge: string;
  badgeColor: string;
  tagline: string;
  description: string;
  photoLimit: number | null; // null = sınırsız, sayı = maks limit
  canUploadCustomBg: boolean;
  canLiveSlideshow: boolean;
  canModerate: boolean;
  allowedCategories: string[]; // Template categories: 'all' or specific
  allowedFonts?: string[]; // null/undefined = all Google Fonts
  priceAnchor?: string; // Etsy referansı için (opsiyonel)
}

export const PACKAGES: Record<PackageType, PackageConfig> = {
  starter: {
    id: "starter",
    name: "Başlangıç & Parti Paketi (50 Foto)",
    badge: "5$ Başlangıç Paketi",
    badgeColor: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
    tagline: "Küçük aile buluşmaları, doğum günleri ve samimi kutlamalar için",
    description: "50 fotoğraf yükleme kotası, anında QR kod ile misafir paylaşımı, hızlı ZIP indirme ve moderasyon koruması.",
    photoLimit: 50,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    allowedCategories: ["Doğum Günü", "Yılbaşı", "Gala & Parti"],
    priceAnchor: "$5 - $7 (Etsy)",
  },
  newyear: {
    id: "newyear",
    name: "Yılbaşı & Kutlama Paketi",
    badge: "Yılbaşı Paketi",
    badgeColor: "bg-red-500/10 text-red-700 border-red-200",
    tagline: "Yılbaşı partileri, eğlence ve kutlamalar için hazır şablonlar",
    description: "Özel yılbaşı ve parti temaları, 200 fotoğraf yükleme kotası, moderasyon ve temel özelleştirme.",
    photoLimit: 200,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    allowedCategories: ["Yılbaşı", "Gala & Parti"],
    priceAnchor: "$10 - $14 (Etsy)",
  },
  wedding: {
    id: "wedding",
    name: "Düğün & Romantik Paket",
    badge: "Düğün Paketi",
    badgeColor: "bg-amber-500/10 text-amber-700 border-amber-200",
    tagline: "Düğün, nişan ve kına geceleri için sınırsız anı toplama",
    description: "Romantik zarif fontlar, lüks renk paletleri, sınırsız fotoğraf yükleme ve Canlı Projeksiyon (Slideshow) modu.",
    photoLimit: null, // Sınırsız
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    allowedCategories: ["Düğün", "Nişan & Söz", "Kına & Bekarlığa Veda"],
    priceAnchor: "$19 - $29 (Etsy)",
    allowedFonts: [
      "Playfair Display",
      "Cinzel",
      "Great Vibes",
      "Alex Brush",
      "Cormorant Garamond",
      "Montserrat",
      "Bodoni Moda",
      "Prata",
      "Italiana",
      "Parisienne",
    ],
  },
  corporate: {
    id: "corporate",
    name: "Kurumsal Etkinlik & Zirve Paketi",
    badge: "Kurumsal Minimalist",
    badgeColor: "bg-zinc-900/10 text-zinc-900 border-zinc-300",
    tagline: "Kongre, lansman ve kurumsal şirket zirveleri için sade ve süslemesiz tasarım",
    description: "Net beyaz zemin, tok siyah tipografi, sıfır süsleme, isteğe bağlı şirket görseli/arka planı yükleme, 1000 fotoğraf kotası ve canlı projeksiyon.",
    photoLimit: 1000,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    allowedCategories: ["Gala & Parti", "Mezuniyet & Balo"],
    priceAnchor: "$39 - $49 (Etsy)",
  },
  mega_bundle: {
    id: "mega_bundle",
    name: "Mega Bundle (VIP Her Şey Dahil)",
    badge: "Mega Bundle VIP",
    badgeColor: "bg-purple-500/10 text-purple-700 border-purple-200",
    tagline: "Tüm etkinlik türleri, sınırsız özellik ve tam özelleştirme özgürlüğü",
    description: "Tüm hazır şablonlar (14+), tüm Google Fonts, cihazdan özel arka plan görseli yükleme, sınırsız fotoğraf ve canlı projeksiyon.",
    photoLimit: null, // Sınırsız
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    allowedCategories: ["all"],
    priceAnchor: "$49 - $69 (Etsy)",
  },
};

export function getPackageConfig(type: PackageType | undefined | null): PackageConfig {
  if (!type || !PACKAGES[type]) {
    return PACKAGES.wedding; // Varsayılan paket
  }
  return PACKAGES[type];
}

// Test / Demo Lisans Anahtarları (Etsy entegrasyonu simülasyonu)
export const DEMO_LICENSES: { key: string; package: PackageType; note: string }[] = [
  { key: "START-2026-TEST", package: "starter", note: "Başlangıç Paketi (50 Foto Limit - 5$)" },
  { key: "PARTY-2026-TEST", package: "starter", note: "Parti Paketi (50 Foto Limit - 5$)" },
  { key: "NY-2026-TEST", package: "newyear", note: "Yılbaşı Paketi (200 Foto Limit)" },
  { key: "WED-2026-TEST", package: "wedding", note: "Düğün Paketi (Sınırsız + Projeksiyon)" },
  { key: "MEGA-2026-TEST", package: "mega_bundle", note: "Mega Bundle (VIP - Tüm Yetkiler Açık)" },
];

