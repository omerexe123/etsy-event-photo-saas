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
  newyear: {
    id: "newyear",
    name: "Yılbaşı & Kutlama Paketi",
    badge: "Yılbaşı Paketi",
    badgeColor: "bg-red-500/10 text-red-700 border-red-200",
    tagline: "Yılbaşı partileri, eğlence ve kutlamalar için hazır şablonlar",
    description: "Özel yılbaşı ve parti temaları, 200 fotoğraf yükleme kotası ve temel özelleştirme.",
    photoLimit: 200,
    canUploadCustomBg: false,
    canLiveSlideshow: false,
    canModerate: false,
    allowedCategories: ["Yılbaşı", "Gala & Parti"],
  },
  wedding: {
    id: "wedding",
    name: "Düğün & Romantik Paket",
    badge: "Düğün Paketi",
    badgeColor: "bg-amber-500/10 text-amber-700 border-amber-200",
    tagline: "Düğün, nişan ve kına geceleri için sınırsız anı toplama",
    description: "Romantik zarif fontlar, lüks renk paletleri, sınırsız fotoğraf yükleme ve Canlı Projeksiyon (Slideshow) modu.",
    photoLimit: null, // Sınırsız
    canUploadCustomBg: false,
    canLiveSlideshow: true,
    canModerate: true,
    allowedCategories: ["Düğün", "Nişan & Söz", "Kına & Bekarlığa Veda"],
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
    name: "Kurumsal & Gala Paketi",
    badge: "Kurumsal Paket",
    badgeColor: "bg-blue-500/10 text-blue-700 border-blue-200",
    tagline: "Şirket etkinlikleri, lansmanlar ve kurumsal galalar için",
    description: "Kurumsal renkler, 1000 fotoğraf limiti, canlı projeksiyon ve moderasyon.",
    photoLimit: 1000,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    allowedCategories: ["Gala & Parti", "Mezuniyet & Balo"],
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
  { key: "NY-2026-TEST", package: "newyear", note: "Yılbaşı Paketi (200 Foto Limit)" },
  { key: "WED-2026-TEST", package: "wedding", note: "Düğün Paketi (Sınırsız + Projeksiyon)" },
  { key: "MEGA-2026-TEST", package: "mega_bundle", note: "Mega Bundle (VIP - Tüm Yetkiler Açık)" },
];

