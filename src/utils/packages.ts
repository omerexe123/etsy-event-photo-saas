import { PackageType, EventCategory, PackageTier } from "@/types";

export interface PackageConfig {
  id: PackageType;
  name: string;
  category: EventCategory;
  categoryName: string;
  tier: PackageTier;
  tierName: string;
  badge: string;
  badgeColor: string;
  tagline: string;
  description: string;
  photoLimit: number | null; // null = sınırsız, sayı = maks limit
  canUploadCustomBg: boolean;
  canLiveSlideshow: boolean;
  canModerate: boolean;
  canFullCustomizeTheme: boolean; // starter = false (sabit tema), plus/pro = true (tüm temaya müdahale)
  cardTemplatesCount: number; // Kullanılabilir masa kartı şablon sayısı
  allowedCategories: string[]; // Template categories
  allowedFonts?: string[];
  priceAnchor?: string; // Etsy referans fiyatı
}

export const EVENT_CATEGORIES: { id: EventCategory; name: string; icon: string; desc: string }[] = [
  { id: "wedding", name: "Düğün & Romantik", icon: "💍", desc: "Düğün, nişan, nikah ve romantik kutlamalar" },
  { id: "newyear", name: "Yılbaşı & Kutlama", icon: "🎄", desc: "Yılbaşı partileri, eğlence ve kış kutlamaları" },
  { id: "party", name: "Doğum Günü & Parti", icon: "🎂", desc: "Doğum günü, bekarlığa veda, mezuniyet ve partiler" },
  { id: "corporate", name: "Kurumsal & Şirket Zirvesi", icon: "🏢", desc: "Kongre, lansman, gala ve kurumsal toplantılar" },
  { id: "mega_bundle", name: "VIP Mega Bundle", icon: "👑", desc: "Tüm etkinlik türleri ve sınırsız özellikler" },
];

export const PACKAGE_TIERS: { id: PackageTier; name: string; photoLimitText: string; desc: string }[] = [
  { id: "starter", name: "Başlangıç (Starter)", photoLimitText: "50 Fotoğraf", desc: "50 Fotoğraf Kotası, Hazır Sabit Tema, Temel Masa Kartı" },
  { id: "plus", name: "Standart (Plus)", photoLimitText: "250 Fotoğraf", desc: "250 Fotoğraf Kotası, Serbest Tema Tasarımı, Ekstra Kart Şablonları" },
  { id: "pro", name: "VIP (Pro Sınırsız)", photoLimitText: "Sınırsız Fotoğraf", desc: "Sınırsız Fotoğraf, Tam Tema Hakimiyeti, Canlı Projeksiyon (Slideshow)" },
];

export const PACKAGES: Record<string, PackageConfig> = {
  // ================= 1. DÜĞÜN & ROMANTİK =================
  wedding_starter: {
    id: "wedding_starter",
    name: "Düğün & Romantik — Başlangıç (50 Foto)",
    category: "wedding",
    categoryName: "Düğün & Romantik",
    tier: "starter",
    tierName: "Başlangıç (50 Foto)",
    badge: "Düğün Starter",
    badgeColor: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
    tagline: "Küçük ve samimi aile nikahları için ideal başlangıç paketi",
    description: "50 fotoğraf kotası, hazır pastel adaçayı & keten konsepti, temel masa kartı ve misafir QR kodu.",
    photoLimit: 50,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: false,
    cardTemplatesCount: 2,
    allowedCategories: ["Düğün"],
    priceAnchor: "$5 - $7 (Etsy Taban)",
  },
  wedding_plus: {
    id: "wedding_plus",
    name: "Düğün & Romantik — Standart (250 Foto)",
    category: "wedding",
    categoryName: "Düğün & Romantik",
    tier: "plus",
    tierName: "Standart (250 Foto)",
    badge: "Düğün Standart",
    badgeColor: "bg-blue-500/10 text-blue-700 border-blue-200",
    tagline: "Orta büyüklükteki düğünler ve nişanlar için popüler tercih",
    description: "250 fotoğraf kotası, serbest tema tasarımı (5 renk seçici, Google Fonts, şablonlar), 6 adet masa kartı şablonu.",
    photoLimit: 250,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 6,
    allowedCategories: ["Düğün", "Nişan & Söz", "Kına & Bekarlığa Veda"],
    priceAnchor: "$12 - $15 (Etsy)",
  },
  wedding_pro: {
    id: "wedding_pro",
    name: "Düğün & Romantik — VIP (Sınırsız + Projeksiyon)",
    category: "wedding",
    categoryName: "Düğün & Romantik",
    tier: "pro",
    tierName: "VIP (Sınırsız)",
    badge: "Düğün VIP",
    badgeColor: "bg-amber-500/10 text-amber-700 border-amber-200",
    tagline: "Büyük düğünler için sınırsız anı toplama ve Canlı Projeksiyon modu",
    description: "Sınırsız fotoğraf kotası, canlı projeksiyon (slideshow) dev ekran modu, tam tema özgürlüğü ve tüm masa kartları.",
    photoLimit: null,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 15,
    allowedCategories: ["Düğün", "Nişan & Söz", "Kına & Bekarlığa Veda"],
    priceAnchor: "$24 - $29 (Etsy)",
  },

  // ================= 2. YILBAŞI & KUTLAMA =================
  newyear_starter: {
    id: "newyear_starter",
    name: "Yılbaşı & Kutlama — Başlangıç (50 Foto)",
    category: "newyear",
    categoryName: "Yılbaşı & Kutlama",
    tier: "starter",
    tierName: "Başlangıç (50 Foto)",
    badge: "Yılbaşı Starter",
    badgeColor: "bg-red-500/10 text-red-700 border-red-200",
    tagline: "Samimi ev partileri ve küçük yılbaşı kutlamaları için",
    description: "50 fotoğraf kotası, hazır kar mavisi ve kış parıltısı teması, anında QR kod ile misafir paylaşımı.",
    photoLimit: 50,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: false,
    cardTemplatesCount: 2,
    allowedCategories: ["Yılbaşı"],
    priceAnchor: "$5 - $7 (Etsy Taban)",
  },
  newyear_plus: {
    id: "newyear_plus",
    name: "Yılbaşı & Kutlama — Standart (250 Foto)",
    category: "newyear",
    categoryName: "Yılbaşı & Kutlama",
    tier: "plus",
    tierName: "Standart (250 Foto)",
    badge: "Yılbaşı Standart",
    badgeColor: "bg-red-500/10 text-red-700 border-red-200",
    tagline: "Kulüp partileri ve eğlenceli yeni yıl kutlamaları için",
    description: "250 fotoğraf kotası, serbest renk ve şablon özelleştirmesi, parti kartı şablonları.",
    photoLimit: 250,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 6,
    allowedCategories: ["Yılbaşı", "Gala & Parti"],
    priceAnchor: "$12 - $15 (Etsy)",
  },
  newyear_pro: {
    id: "newyear_pro",
    name: "Yılbaşı & Kutlama — VIP (Sınırsız + Projeksiyon)",
    category: "newyear",
    categoryName: "Yılbaşı & Kutlama",
    tier: "pro",
    tierName: "VIP (Sınırsız)",
    badge: "Yılbaşı VIP",
    badgeColor: "bg-red-500/10 text-red-700 border-red-200",
    tagline: "Büyük yılbaşı partileri ve otel galaları için canlı projeksiyon",
    description: "Sınırsız fotoğraf, partide dev ekrana canlı akış modu (slideshow), tam tema hakimiyeti ve tüm şablonlar.",
    photoLimit: null,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 15,
    allowedCategories: ["Yılbaşı", "Gala & Parti"],
    priceAnchor: "$24 - $29 (Etsy)",
  },

  // ================= 3. DOĞUM GÜNÜ & PARTİ =================
  party_starter: {
    id: "party_starter",
    name: "Doğum Günü & Parti — Başlangıç (50 Foto)",
    category: "party",
    categoryName: "Doğum Günü & Parti",
    tier: "starter",
    tierName: "Başlangıç (50 Foto)",
    badge: "Parti Starter",
    badgeColor: "bg-pink-500/10 text-pink-700 border-pink-200",
    tagline: "Doğum günleri ve samimi kutlamalar için pratik çözüm",
    description: "50 fotoğraf kotası, hazır pastel şeftali & vanilya partisi teması, hızlı QR indirme.",
    photoLimit: 50,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: false,
    cardTemplatesCount: 2,
    allowedCategories: ["Doğum Günü", "Gala & Parti"],
    priceAnchor: "$5 - $7 (Etsy Taban)",
  },
  party_plus: {
    id: "party_plus",
    name: "Doğum Günü & Parti — Standart (250 Foto)",
    category: "party",
    categoryName: "Doğum Günü & Parti",
    tier: "plus",
    tierName: "Standart (250 Foto)",
    badge: "Parti Standart",
    badgeColor: "bg-pink-500/10 text-pink-700 border-pink-200",
    tagline: "Büyük doğum günü ve mezuniyet partileri için",
    description: "250 fotoğraf kotası, serbest renk paletleri ve Google fontları, parti davetiye kartları.",
    photoLimit: 250,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 6,
    allowedCategories: ["Doğum Günü", "Gala & Parti", "Mezuniyet & Balo"],
    priceAnchor: "$12 - $15 (Etsy)",
  },
  party_pro: {
    id: "party_pro",
    name: "Doğum Günü & Parti — VIP (Sınırsız + Projeksiyon)",
    category: "party",
    categoryName: "Doğum Günü & Parti",
    tier: "pro",
    tierName: "VIP (Sınırsız)",
    badge: "Parti VIP",
    badgeColor: "bg-pink-500/10 text-pink-700 border-pink-200",
    tagline: "Festivaller ve büyük kutlamalar için dev ekran canlı projeksiyon",
    description: "Sınırsız fotoğraf kotası, canlı projeksiyon slayt gösterisi, tam tema kontrolü ve tüm kartlar.",
    photoLimit: null,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 15,
    allowedCategories: ["Doğum Günü", "Gala & Parti", "Mezuniyet & Balo"],
    priceAnchor: "$24 - $29 (Etsy)",
  },

  // ================= 4. KURUMSAL ETKİNLİK & ZİRVE =================
  corporate_starter: {
    id: "corporate_starter",
    name: "Kurumsal & Zirve — Başlangıç (50 Foto)",
    category: "corporate",
    categoryName: "Kurumsal & Şirket Zirvesi",
    tier: "starter",
    tierName: "Başlangıç (50 Foto)",
    badge: "Kurumsal Starter",
    badgeColor: "bg-zinc-900/10 text-zinc-900 border-zinc-300",
    tagline: "Küçük şirket toplantıları ve şirket içi kutlamalar için",
    description: "50 fotoğraf kotası, sade net beyaz kurumsal tasarım, şirket misafir QR kodu.",
    photoLimit: 50,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: false,
    cardTemplatesCount: 2,
    allowedCategories: ["Gala & Parti"],
    priceAnchor: "$9 - $12 (Etsy)",
  },
  corporate_plus: {
    id: "corporate_plus",
    name: "Kurumsal & Zirve — Standart (250 Foto)",
    category: "corporate",
    categoryName: "Kurumsal & Şirket Zirvesi",
    tier: "plus",
    tierName: "Standart (250 Foto)",
    badge: "Kurumsal Standart",
    badgeColor: "bg-zinc-900/10 text-zinc-900 border-zinc-300",
    tagline: "Lansman, seminer ve departman etkinlikleri için",
    description: "250 fotoğraf kotası, kurumsal renkleri ayarlama imkanı, şirket logosu ve kurumsal masa kartları.",
    photoLimit: 250,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 6,
    allowedCategories: ["Gala & Parti", "Mezuniyet & Balo"],
    priceAnchor: "$19 - $24 (Etsy)",
  },
  corporate_pro: {
    id: "corporate_pro",
    name: "Kurumsal & Zirve — VIP (1000 Foto + Projeksiyon)",
    category: "corporate",
    categoryName: "Kurumsal & Şirket Zirvesi",
    tier: "pro",
    tierName: "VIP (1000 Foto)",
    badge: "Kurumsal VIP",
    badgeColor: "bg-zinc-900/10 text-zinc-900 border-zinc-300",
    tagline: "Büyük kongre, zirve ve ürün lansmanları için sahne projeksiyonu",
    description: "1000 fotoğraf kotası, sahnede canlı projeksiyon (slideshow) dev ekran akışı, tam marka özelleştirmesi.",
    photoLimit: 1000,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 15,
    allowedCategories: ["Gala & Parti", "Mezuniyet & Balo"],
    priceAnchor: "$39 - $49 (Etsy)",
  },

  // ================= 5. VIP MEGA BUNDLE =================
  mega_bundle: {
    id: "mega_bundle",
    name: "Mega Bundle (VIP Her Şey Dahil)",
    category: "mega_bundle",
    categoryName: "VIP Mega Bundle",
    tier: "pro",
    tierName: "VIP (Sınırsız)",
    badge: "Mega VIP",
    badgeColor: "bg-purple-500/10 text-purple-700 border-purple-200",
    tagline: "Tüm etkinlik türleri, sınırsız özellik ve tam özgürlük",
    description: "Tüm şablonlar, tüm Google fontları, sınırsız fotoğraf, canlı projeksiyon ve en üst düzey öncelik.",
    photoLimit: null,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 15,
    allowedCategories: ["all"],
    priceAnchor: "$49 - $69 (Etsy)",
  },

  // ================= GERİYE DÖNÜK UYUMLULUK ALIAS'LARI =================
  starter: {
    id: "starter",
    name: "Başlangıç Paketi (50 Foto)",
    category: "wedding",
    categoryName: "Başlangıç",
    tier: "starter",
    tierName: "Başlangıç (50 Foto)",
    badge: "5$ Başlangıç",
    badgeColor: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
    tagline: "50 fotoğraf kotası ve hazır sabit tema",
    description: "50 fotoğraf kotası, hazır pastel şeftali konsepti, temel masa kartı.",
    photoLimit: 50,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: false,
    cardTemplatesCount: 2,
    allowedCategories: ["Doğum Günü", "Yılbaşı", "Gala & Parti"],
    priceAnchor: "$5 - $7 (Etsy)",
  },
  newyear: {
    id: "newyear",
    name: "Yılbaşı & Kutlama Paketi",
    category: "newyear",
    categoryName: "Yılbaşı & Kutlama",
    tier: "plus",
    tierName: "Standart (250 Foto)",
    badge: "Yılbaşı Paketi",
    badgeColor: "bg-red-500/10 text-red-700 border-red-200",
    tagline: "Yılbaşı partileri ve kutlamalar için",
    description: "250 fotoğraf kotası, serbest renk ve şablon seçimi.",
    photoLimit: 250,
    canUploadCustomBg: true,
    canLiveSlideshow: false,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 6,
    allowedCategories: ["Yılbaşı", "Gala & Parti"],
    priceAnchor: "$10 - $14 (Etsy)",
  },
  wedding: {
    id: "wedding",
    name: "Düğün & Romantik Paket (VIP)",
    category: "wedding",
    categoryName: "Düğün & Romantik",
    tier: "pro",
    tierName: "VIP (Sınırsız)",
    badge: "Düğün Paketi",
    badgeColor: "bg-amber-500/10 text-amber-700 border-amber-200",
    tagline: "Düğün ve nişanlar için sınırsız anı toplama",
    description: "Romantik zarif fontlar, sınırsız fotoğraf ve Canlı Projeksiyon.",
    photoLimit: null,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 15,
    allowedCategories: ["Düğün", "Nişan & Söz", "Kına & Bekarlığa Veda"],
    priceAnchor: "$19 - $29 (Etsy)",
  },
  corporate: {
    id: "corporate",
    name: "Kurumsal Etkinlik & Zirve (VIP)",
    category: "corporate",
    categoryName: "Kurumsal & Şirket Zirvesi",
    tier: "pro",
    tierName: "VIP (1000 Foto)",
    badge: "Kurumsal Minimalist",
    badgeColor: "bg-zinc-900/10 text-zinc-900 border-zinc-300",
    tagline: "Kongre ve lansmanlar için sade kurumsal tasarım",
    description: "Net beyaz zemin, tok siyah tipografi, 1000 fotoğraf kotası ve canlı projeksiyon.",
    photoLimit: 1000,
    canUploadCustomBg: true,
    canLiveSlideshow: true,
    canModerate: true,
    canFullCustomizeTheme: true,
    cardTemplatesCount: 15,
    allowedCategories: ["Gala & Parti", "Mezuniyet & Balo"],
    priceAnchor: "$39 - $49 (Etsy)",
  },
};

/**
 * Paket yapılandırmasını döndürür. Eski veya bileşik anahtarları kusursuz çözer.
 */
export function getPackageConfig(type: PackageType | string | undefined | null): PackageConfig {
  if (!type) {
    return PACKAGES.wedding_pro || PACKAGES.wedding;
  }
  if (PACKAGES[type]) {
    return PACKAGES[type];
  }
  // Geriye dönük çözümleme
  if (type === "wedding") return PACKAGES.wedding_pro;
  if (type === "starter") return PACKAGES.wedding_starter;
  if (type === "newyear") return PACKAGES.newyear_plus;
  if (type === "corporate") return PACKAGES.corporate_pro;
  return PACKAGES.wedding_pro || PACKAGES.wedding;
}

/**
 * Paketin Başlangıç (Starter) seviyesinde olup olmadığını test eder.
 */
export function isStarterTier(type: PackageType | string | undefined | null): boolean {
  if (!type) return false;
  return type === "starter" || type.endsWith("_starter");
}

/**
 * Paketin Etkinlik Türünü döndürür (wedding, newyear, party, corporate, mega_bundle).
 */
export function getEventCategory(type: PackageType | string | undefined | null): EventCategory {
  if (!type) return "wedding";
  if (type === "starter" || type.startsWith("wedding")) return "wedding";
  if (type.startsWith("newyear")) return "newyear";
  if (type.startsWith("party") || type.startsWith("birthday")) return "party";
  if (type.startsWith("corporate")) return "corporate";
  if (type.startsWith("mega")) return "mega_bundle";
  return "wedding";
}

/**
 * Paketin Katman Seviyesini döndürür (starter, plus, pro).
 */
export function getPackageTier(type: PackageType | string | undefined | null): PackageTier {
  if (!type) return "pro";
  if (type === "starter" || type.endsWith("_starter")) return "starter";
  if (type.endsWith("_plus")) return "plus";
  return "pro";
}

/**
 * Etkinlik türü ve katmandan bileşik anahtar üretir.
 */
export function buildCompoundPackageId(category: EventCategory, tier: PackageTier): PackageType {
  if (category === "mega_bundle") return "mega_bundle";
  return `${category}_${tier}` as PackageType;
}

/**
 * Pakete ve opsiyonel sipariş numarası/tohumuna göre standart Etsy lisans anahtarı üretir.
 * Örn: WED-START-384920-2026, WED-PLUS-384920-2026, WED-PRO-384920-2026
 */
export function generateLicenseKeyForPackage(
  packageType: PackageType | string | undefined | null,
  seedOrDigits?: string
): string {
  const cat = getEventCategory(packageType);
  const tier = getPackageTier(packageType);

  const prefixMap: Record<string, string> = {
    wedding: "WED",
    newyear: "NY",
    party: "PARTY",
    corporate: "CORP",
    mega_bundle: "MEGA",
  };

  const tierMap: Record<string, string> = {
    starter: "START",
    plus: "PLUS",
    pro: "PRO",
  };

  const prefix = prefixMap[cat] || "WED";
  const tierCode = cat === "mega_bundle" ? "VIP" : (tierMap[tier] || "PRO");

  let code = "";
  if (seedOrDigits) {
    const digitsOnly = seedOrDigits.replace(/\D/g, "");
    code = digitsOnly.length >= 6 ? digitsOnly.slice(-6) : (digitsOnly.padStart(6, "0") || "123456");
  } else {
    const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  }

  const year = new Date().getFullYear().toString();
  return `${prefix}-${tierCode}-${code}-${year}`;
}

/**
 * Girilen lisans anahtarından satın alınan paketi (Kategori + Tier) kusursuz tespit eder.
 */
export function inferPackageFromKey(cleanKey: string): PackageType {
  const upper = cleanKey.toUpperCase().trim();

  // 1. Doğrudan demo listesinde tam eşleşme
  const demo = DEMO_LICENSES.find((d) => d.key === upper);
  if (demo) return demo.package;

  // 2. Kategori Tespiti
  let cat: EventCategory = "wedding";
  if (upper.startsWith("NY") || upper.includes("NEWYEAR") || upper.includes("YILBASI")) cat = "newyear";
  else if (upper.startsWith("PARTY") || upper.startsWith("BIRTHDAY") || upper.includes("PARTI")) cat = "party";
  else if (upper.startsWith("CORP") || upper.includes("KURUMSAL")) cat = "corporate";
  else if (upper.startsWith("MEGA") || upper.includes("BUNDLE")) return "mega_bundle";
  else if (upper.startsWith("WED") || upper.includes("DUGUN") || upper.includes("NISAN")) cat = "wedding";

  // 3. Katman Tespiti
  let tier: PackageTier = "starter";
  if (upper.includes("PRO") || upper.includes("VIP") || upper.includes("SINIRSIZ")) {
    tier = "pro";
  } else if (upper.includes("PLUS") || upper.includes("STANDART") || upper.includes("250")) {
    tier = "plus";
  } else if (upper.includes("START") || upper.includes("50")) {
    tier = "starter";
  } else {
    // Geriye dönük uyumluluk: "WED-xxxx" doğrudan VIP sayılır
    if (upper.startsWith("WED-")) tier = "pro";
    else tier = "starter";
  }

  return buildCompoundPackageId(cat, tier);
}

// Test / Demo Lisans Anahtarları (Etsy Çift Bölmeli Simülasyonu)
export const DEMO_LICENSES: { key: string; package: PackageType; note: string }[] = [
  // Düğün Listelemesi
  { key: "WED-START-TEST", package: "wedding_starter", note: "Düğün — Başlangıç (50 Foto / Sabit Tema)" },
  { key: "WED-PLUS-TEST", package: "wedding_plus", note: "Düğün — Standart (250 Foto / Serbest Tema)" },
  { key: "WED-PRO-TEST", package: "wedding_pro", note: "Düğün — VIP (Sınırsız Foto + Projeksiyon)" },

  // Yılbaşı Listelemesi
  { key: "NY-START-TEST", package: "newyear_starter", note: "Yılbaşı — Başlangıç (50 Foto)" },
  { key: "NY-PLUS-TEST", package: "newyear_plus", note: "Yılbaşı — Standart (250 Foto)" },
  { key: "NY-PRO-TEST", package: "newyear_pro", note: "Yılbaşı — VIP (Sınırsız + Projeksiyon)" },

  // Doğum Günü / Parti Listelemesi
  { key: "PARTY-START-TEST", package: "party_starter", note: "Parti — Başlangıç (50 Foto)" },
  { key: "PARTY-PLUS-TEST", package: "party_plus", note: "Parti — Standart (250 Foto)" },
  { key: "PARTY-PRO-TEST", package: "party_pro", note: "Parti — VIP (Sınırsız + Projeksiyon)" },

  // Kurumsal Listelemesi
  { key: "CORP-START-TEST", package: "corporate_starter", note: "Kurumsal — Başlangıç (50 Foto)" },
  { key: "CORP-PRO-TEST", package: "corporate_pro", note: "Kurumsal — VIP (1000 Foto + Projeksiyon)" },

  // Mega VIP
  { key: "MEGA-VIP-TEST", package: "mega_bundle", note: "Mega Bundle VIP (Her Şey Dahil Sınırsız)" },

  // Eski Test Anahtarları (Geriye Dönük)
  { key: "WED-2026-TEST", package: "wedding_pro", note: "Eski Düğün VIP Test Anahtarı" },
  { key: "START-2026-TEST", package: "wedding_starter", note: "Eski Starter Test Anahtarı" },
];
