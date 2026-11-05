import { ThemeSettings, PackageType } from "@/types";

export interface GoogleFontOption {
  name: string;
  category: "El Yazısı / Kaligrafi" | "Lüks Serif" | "Modern Sans" | "Gösterişli Display";
}

export const POPULAR_GOOGLE_FONTS: GoogleFontOption[] = [
  // 1. El Yazısı & Kaligrafi
  { name: "Great Vibes", category: "El Yazısı / Kaligrafi" },
  { name: "Dancing Script", category: "El Yazısı / Kaligrafi" },
  { name: "Alex Brush", category: "El Yazısı / Kaligrafi" },
  { name: "Parisienne", category: "El Yazısı / Kaligrafi" },
  { name: "Sacramento", category: "El Yazısı / Kaligrafi" },
  { name: "Satisfy", category: "El Yazısı / Kaligrafi" },
  { name: "Allura", category: "El Yazısı / Kaligrafi" },
  { name: "Caveat", category: "El Yazısı / Kaligrafi" },

  // 2. Lüks Serif
  { name: "Playfair Display", category: "Lüks Serif" },
  { name: "Cormorant Garamond", category: "Lüks Serif" },
  { name: "Cinzel", category: "Lüks Serif" },
  { name: "Bodoni Moda", category: "Lüks Serif" },
  { name: "Prata", category: "Lüks Serif" },
  { name: "Italiana", category: "Lüks Serif" },
  { name: "Lora", category: "Lüks Serif" },
  { name: "EB Garamond", category: "Lüks Serif" },

  // 3. Modern Sans
  { name: "Plus Jakarta Sans", category: "Modern Sans" },
  { name: "Montserrat", category: "Modern Sans" },
  { name: "Outfit", category: "Modern Sans" },
  { name: "Poppins", category: "Modern Sans" },
  { name: "Inter", category: "Modern Sans" },
  { name: "Urbanist", category: "Modern Sans" },
  { name: "DM Sans", category: "Modern Sans" },
  { name: "Manrope", category: "Modern Sans" },

  // 4. Gösterişli & Display
  { name: "Abril Fatface", category: "Gösterişli Display" },
  { name: "Syne", category: "Gösterişli Display" },
  { name: "Righteous", category: "Gösterişli Display" },
];

export function loadGoogleFontDynamic(fontName: string) {
  if (typeof document === "undefined" || !fontName) return;
  const cleanName = fontName.replace(/['",]/g, "").trim();
  const id = `gfont-${cleanName.replace(/\s+/g, "-").toLowerCase()}`;

  if (document.getElementById(id)) return;

  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(cleanName).replace(/%20/g, "+")}:wght@300;400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}

// =========================================================================
// 🌸 HER PAKET İÇİN ÖZEL PASTEL VARSAYILAN TEMALAR
// =========================================================================

export interface CuratedBackground {
  id: string;
  name: string;
  url: string;
  thumb: string;
}

export const PACKAGE_CURATED_BACKGROUNDS: Record<string, CuratedBackground[]> = {
  starter: [
    {
      id: "starter-balloons",
      name: "Pastel Balonlar & Parti",
      url: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "starter-peach",
      name: "Şeftali & Altın Işıltı",
      url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "starter-cake",
      name: "Doğum Günü Kutlaması",
      url: "https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "starter-warm",
      name: "Sıcak Samimi Kutlama",
      url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=300&q=80",
    },
  ],
  wedding: [
    {
      id: "wedding-sage",
      name: "Adaçayı Buketi & Keten",
      url: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "wedding-champagne",
      name: "Romantik Şampanya & Mum",
      url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "wedding-arch",
      name: "Kır Düğünü Kemeri & Çiçek",
      url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "wedding-silk",
      name: "Zarif Beyaz İpek & Buket",
      url: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=300&q=80",
    },
  ],
  newyear: [
    {
      id: "newyear-frost",
      name: "Kış Parıltısı & Konfeti",
      url: "https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "newyear-bokeh",
      name: "Altın Işıltılı Gece Bokeh",
      url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "newyear-toast",
      name: "Kutlama Şampanya Kadehleri",
      url: "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "newyear-lights",
      name: "Yeni Yıl Ağaç Işıkları",
      url: "https://images.unsplash.com/photo-1512474932049-78ac69ede12c?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1512474932049-78ac69ede12c?auto=format&fit=crop&w=300&q=80",
    },
  ],
  corporate: [
    {
      id: "corp-white",
      name: "Sade Net Beyaz (Varsayılan)",
      url: "",
      thumb: "https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "corp-arch",
      name: "Modern Mimari & Geometri",
      url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "corp-stage",
      name: "Lansman & Kongre Sahnesi",
      url: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "corp-office",
      name: "Minimalist Şirket Zirvesi",
      url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=300&q=80",
    },
  ],
  mega_bundle: [
    {
      id: "vip-rose",
      name: "Pastel Gül Kurusu & Kaşmir",
      url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "vip-stars",
      name: "Masalsı Yıldızlı Gece",
      url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "vip-sage",
      name: "Pastel Adaçayı Zarafeti",
      url: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "vip-gold",
      name: "Lüks Şampanya & Altın Işıltı",
      url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80",
      thumb: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80",
    },
  ],
};

export const PACKAGE_DEFAULT_THEMES: Record<string, ThemeSettings> = {
  // 1. STARTER (5$) - Sıcak Pastel Şeftali & Krem Vanilya
  starter: {
    primaryColor: "#c86d51", // Muted Pastel Terracotta
    secondaryColor: "#e6b09c", // Soft Peach Tint
    tertiaryColor: "#f3e3d9", // Buttercream Oat
    backgroundColor: "#faf5f0", // Warm Vanilla Milk
    textColor: "#382923", // Deep Espresso (Kusursuz Kontrast)
    welcomeTitle: "Kutlamamıza Hoş Geldiniz",
    welcomeMessage: "Bu özel günümüzden yakaladığınız en tatlı ve doğal anları albümümüze ekleyin.",
    extraNote: "Fotoğraflarınızı anında yükleyebilir, anıları canlı izleyebilirsiniz!",
    eventDate: "Özel Kutlama Günü",
    buttonColor: "#c86d51",
    buttonTextColor: "#ffffff",
    accentColor: "#f0c7b5",
    fontFamily: "Outfit",
    backgroundType: "image",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1600&q=80",
    backgroundBlur: 8,
    paletteId: "pastel-peach-vanilla",
    templateId: "starter-pastel-peach",
    requireModeration: false,
  },

  // 2. WEDDING - Pastel Adaçayı Yeşili & Keten Beji (Zarif Romantizm)
  wedding: {
    primaryColor: "#546e55", // Botanical Muted Sage
    secondaryColor: "#9bb59c", // Soft Eucalyptus Tint
    tertiaryColor: "#e1ebe0", // Light Sage Linen
    backgroundColor: "#f4f6f3", // Pale Sage Mist
    textColor: "#202a21", // Deep Forest Slate
    welcomeTitle: "Düğün Albümümüze Hoş Geldiniz",
    welcomeMessage: "Birlikte kutladığımız bu masalsı günün tüm unutulmaz karelerini bizimle paylaşın.",
    extraNote: "Çiftimize ömür boyu hatıra kalacak güzel bir not bırakmayı unutmayın!",
    eventDate: "Mutlu Düğün Günü",
    buttonColor: "#546e55",
    buttonTextColor: "#ffffff",
    accentColor: "#bfd6c0",
    fontFamily: "Playfair Display",
    backgroundType: "image",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=80",
    backgroundBlur: 6,
    paletteId: "pastel-sage-linen",
    templateId: "wedding-pastel-sage",
    requireModeration: false,
  },

  // 3. NEWYEAR - Pastel Pudra Mavisi & Kar Parıltısı
  newyear: {
    primaryColor: "#4f728c", // Muted Nordic Slate Blue
    secondaryColor: "#9ec0d6", // Pastel Frost Tint
    tertiaryColor: "#deedf5", // Pale Ice Cream
    backgroundColor: "#f0f5f9", // Winter Morning Mist
    textColor: "#1d2933", // Deep Midnight Slate
    welcomeTitle: "Yeni Yıl & Kutlama Albümü",
    welcomeMessage: "Yeni yıla girerken ve gece boyunca çektiğiniz en neşeli fotoğrafları bekliyoruz!",
    extraNote: "Geri sayım anından yakaladığınız tüm pozları duvara yansıtıyoruz!",
    eventDate: "Yılbaşı Gecesi",
    buttonColor: "#4f728c",
    buttonTextColor: "#ffffff",
    accentColor: "#c2dded",
    fontFamily: "Cinzel",
    backgroundType: "image",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1600&q=80",
    backgroundBlur: 7,
    paletteId: "pastel-powder-blue",
    templateId: "newyear-pastel-frost",
    requireModeration: false,
  },

  // 4. CORPORATE - Net Beyaz, Siyah Tipografi & Minimalist Buton (Sıfır Süsleme)
  corporate: {
    primaryColor: "#09090b", // Tok Kurumsal Siyah Buton
    secondaryColor: "#71717a", // Nötr İnce Çerçeve
    tertiaryColor: "#f4f4f5", // Temiz Nötr Yüzey
    backgroundColor: "#ffffff", // NET BEYAZ ARKA PLAN
    textColor: "#09090b", // Net Siyah Tipografi
    welcomeTitle: "Etkinlik Fotoğraf Albümü",
    welcomeMessage: "Etkinlik boyunca çektiğiniz fotoğrafları doğrudan albüme yükleyebilirsiniz.",
    extraNote: "",
    eventDate: "",
    buttonColor: "#09090b",
    buttonTextColor: "#ffffff",
    accentColor: "#27272a",
    fontFamily: "Inter",
    backgroundType: "color", // Varsayılan net beyaz zemin
    backgroundImageUrl: "",
    backgroundBlur: 0,
    paletteId: "corporate-clean-white",
    templateId: "corporate-minimal-white",
    requireModeration: false,
  },

  // 5. MEGA BUNDLE VIP - Pastel Gül Kurusu & Kaşmir İpeği
  mega_bundle: {
    primaryColor: "#9c5f6e", // Muted Dusty Rose / Mauve
    secondaryColor: "#d59fa9", // Soft Blossom Tint
    tertiaryColor: "#f0dbe0", // Pale Cashmere
    backgroundColor: "#f9f4f5", // Silk Rose Mist
    textColor: "#2b1b20", // Deep Plum Espresso
    welcomeTitle: "Büyük VIP Kutlama Albümü",
    welcomeMessage: "En özel davetlilerimizle paylaştığımız bu unutulmaz geceden kareleri burada topluyoruz.",
    extraNote: "Fotoğraflarınız anında dev ekranda canlı slayt olarak dönecektir.",
    eventDate: "Özel VIP Davet",
    buttonColor: "#9c5f6e",
    buttonTextColor: "#ffffff",
    accentColor: "#eac0c8",
    fontFamily: "Alex Brush",
    backgroundType: "image",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
    backgroundBlur: 6,
    paletteId: "pastel-dusty-rose",
    templateId: "vip-pastel-cashmere",
    requireModeration: false,
  },
};

export function getDefaultThemeForPackage(type: PackageType | string | undefined | null): ThemeSettings {
  if (!type) {
    return PACKAGE_DEFAULT_THEMES.wedding;
  }
  if (PACKAGE_DEFAULT_THEMES[type]) {
    return PACKAGE_DEFAULT_THEMES[type];
  }
  if (type.startsWith("wedding")) return PACKAGE_DEFAULT_THEMES.wedding;
  if (type.startsWith("newyear")) return PACKAGE_DEFAULT_THEMES.newyear;
  if (type.startsWith("party") || type.startsWith("birthday") || type === "starter") return PACKAGE_DEFAULT_THEMES.starter;
  if (type.startsWith("corporate")) return PACKAGE_DEFAULT_THEMES.corporate;
  if (type.startsWith("mega")) return PACKAGE_DEFAULT_THEMES.mega_bundle;
  return PACKAGE_DEFAULT_THEMES.wedding;
}

export function getCuratedBackgroundsForPackage(type: PackageType | string | undefined | null): CuratedBackground[] {
  if (!type) return PACKAGE_CURATED_BACKGROUNDS.wedding;
  if (type.startsWith("wedding")) return PACKAGE_CURATED_BACKGROUNDS.wedding;
  if (type.startsWith("newyear")) return PACKAGE_CURATED_BACKGROUNDS.newyear;
  if (type.startsWith("party") || type.startsWith("birthday") || type === "starter") return PACKAGE_CURATED_BACKGROUNDS.starter;
  if (type.startsWith("corporate")) return PACKAGE_CURATED_BACKGROUNDS.corporate;
  if (type.startsWith("mega")) return PACKAGE_CURATED_BACKGROUNDS.mega_bundle;
  return PACKAGE_CURATED_BACKGROUNDS[type] || PACKAGE_CURATED_BACKGROUNDS.wedding;
}

// Genel Fallback Teması (Pastel Adaçayı Yeşili)
export const DEFAULT_THEME: ThemeSettings = PACKAGE_DEFAULT_THEMES.wedding;

// =========================================================================
// 🎨 HAZIR PASTEL ETKİNLİK ŞABLONLARI
// =========================================================================

export interface EventTemplate {
  id: string;
  category:
    | "Düğün"
    | "Nişan & Söz"
    | "Kına & Bekarlığa Veda"
    | "Yılbaşı"
    | "Doğum Günü"
    | "Gala & Parti"
    | "Mezuniyet & Balo";
  name: string;
  tagline: string;
  backgroundImageUrl: string;
  backgroundColor: string;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  buttonColor: string;
  buttonTextColor: string;
  textColor: string;
  accentColor: string;
  fontFamily: string;
  backgroundBlur: number;
  welcomeMessage: string;
  extraNote: string;
}

export const EVENT_TEMPLATES: EventTemplate[] = [
  // 1. DÜĞÜN & ROMANTİK (PASTEL)
  {
    id: "wedding-pastel-sage",
    category: "Düğün",
    name: "Pastel Adaçayı & Keten Beji",
    tagline: "Doğal zeytin yaprakları, keten dokular ve dingin zarafet",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#f4f6f3",
    primaryColor: "#546e55",
    secondaryColor: "#9bb59c",
    tertiaryColor: "#e1ebe0",
    buttonColor: "#546e55",
    buttonTextColor: "#ffffff",
    textColor: "#202a21",
    accentColor: "#bfd6c0",
    fontFamily: "Playfair Display",
    backgroundBlur: 6,
    welcomeMessage: "Birlikte kutladığımız bu masalsı günün tüm doğal karelerini bizimle paylaşın.",
    extraNote: "Tüm fotoğraflar anında canlı dev ekrana aktarılacaktır.",
  },
  {
    id: "wedding-pastel-blush",
    category: "Düğün",
    name: "Pastel Pudra Gül & Şampanya",
    tagline: "Yumuşak pembe güller, şampanya ışıltısı ve romantizm",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#faf5f5",
    primaryColor: "#a36874",
    secondaryColor: "#dca7b0",
    tertiaryColor: "#f2dde1",
    buttonColor: "#a36874",
    buttonTextColor: "#ffffff",
    textColor: "#2d1c21",
    accentColor: "#ecc9cf",
    fontFamily: "Great Vibes",
    backgroundBlur: 5,
    welcomeMessage: "En mutlu günümüzden yakaladığınız tüm samimi kareleri albümümüze ekleyin.",
    extraNote: "Ömür boyu saklayacağımız güzel bir not bırakabilirsiniz!",
  },
  {
    id: "wedding-pastel-warm-oat",
    category: "Düğün",
    name: "Pastel Yulaf & Bohem Kumsal",
    tagline: "Ilık rüzgarlar, kuru çiçekler ve sıcak bohem estetik",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#f8f5f0",
    primaryColor: "#9e6f54",
    secondaryColor: "#d4a991",
    tertiaryColor: "#ece0d6",
    buttonColor: "#9e6f54",
    buttonTextColor: "#ffffff",
    textColor: "#32231a",
    accentColor: "#e8cbbc",
    fontFamily: "Cormorant Garamond",
    backgroundBlur: 5,
    welcomeMessage: "Kumsalda gün batımına karşı paylaştığımız her tebessümü bu albümde topluyoruz.",
    extraNote: "Habersiz ve içten çekilen fotoğraflar favorimiz!",
  },

  // 2. NİŞAN & SÖZ
  {
    id: "engagement-pastel-lilac",
    category: "Nişan & Söz",
    name: "Pastel Lavanta & Leylak Büyüsü",
    tagline: "Huzurlu leylak tonları, romantik mumlar ve ilk adım",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#f5f3f8",
    primaryColor: "#71638a",
    secondaryColor: "#b2a5c9",
    tertiaryColor: "#e5e0ee",
    buttonColor: "#71638a",
    buttonTextColor: "#ffffff",
    textColor: "#262030",
    accentColor: "#d1c7e1",
    fontFamily: "Alex Brush",
    backgroundBlur: 5,
    welcomeMessage: "Geleceğe adım attığımız bu ilk gecemizde çektiğiniz fotoğrafları albümümüze ekleyin.",
    extraNote: "Birlikte çekildiğimiz güzel anları bekliyoruz!",
  },

  // 3. DOĞUM GÜNÜ & SAMİMİ PARTİ
  {
    id: "starter-pastel-peach",
    category: "Doğum Günü",
    name: "Pastel Şeftali & Sütlü Vanilya",
    tagline: "Sıcak şeftali konfetileri, pasta dilimleri ve tatlı neşe",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#faf5f0",
    primaryColor: "#c86d51",
    secondaryColor: "#e6b09c",
    tertiaryColor: "#f3e3d9",
    buttonColor: "#c86d51",
    buttonTextColor: "#ffffff",
    textColor: "#382923",
    accentColor: "#f0c7b5",
    fontFamily: "Outfit",
    backgroundBlur: 7,
    welcomeMessage: "Yeni yaşımı kutlarken yanımda olan tüm dostlarımla en neşeli anları topluyoruz!",
    extraNote: "Komik ve eğlenceli pozlar serbesttir!",
  },
  {
    id: "birthday-pastel-mint",
    category: "Doğum Günü",
    name: "Pastel Nane & Ferah Kokteyl",
    tagline: "Ferah nane yeşili, pastel balonlar ve gün ışığı",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#f1f7f4",
    primaryColor: "#477864",
    secondaryColor: "#8ebaa8",
    tertiaryColor: "#d8ebe1",
    buttonColor: "#477864",
    buttonTextColor: "#ffffff",
    textColor: "#1d2e26",
    accentColor: "#b2d8c9",
    fontFamily: "Poppins",
    backgroundBlur: 6,
    welcomeMessage: "Parti boyunca yakaladığınız tüm enerjik anları hemen canlı akışa gönderin!",
    extraNote: "Dans pistinden videoları da bekliyoruz!",
  },

  // 4. YILBAŞI & KIŞ KUTLAMASI
  {
    id: "newyear-pastel-frost",
    category: "Yılbaşı",
    name: "Pastel Kar Mavisi & Buz Işıltısı",
    tagline: "Göz yormayan masmavi kış göğü ve peri ışıkları",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#f0f5f9",
    primaryColor: "#4f728c",
    secondaryColor: "#9ec0d6",
    tertiaryColor: "#deedf5",
    buttonColor: "#4f728c",
    buttonTextColor: "#ffffff",
    textColor: "#1d2933",
    accentColor: "#c2dded",
    fontFamily: "Cinzel",
    backgroundBlur: 7,
    welcomeMessage: "Yeni yıla girerken kadehlerin kalktığı o büyülü anları ölümsüzleştirin.",
    extraNote: "Geri sayım anı fotoğraflarını yüklemeyi unutmayın!",
  },

  // 5. GALA & KURUMSAL
  {
    id: "corporate-pastel-slate",
    category: "Gala & Parti",
    name: "Pastel Çelik & İnci Grisi",
    tagline: "Seçkin kurumsal davetler, sempozyumlar ve gala gecesi",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#f1f3f7",
    primaryColor: "#495b77",
    secondaryColor: "#8e9eb8",
    tertiaryColor: "#e2e7f0",
    buttonColor: "#495b77",
    buttonTextColor: "#ffffff",
    textColor: "#192231",
    accentColor: "#bcc9dc",
    fontFamily: "Plus Jakarta Sans",
    backgroundBlur: 6,
    welcomeMessage: "Etkinliğimiz boyunca yakaladığınız tüm anları resmi dijital albümümüze yükleyin.",
    extraNote: "Tüm katılımcılarımıza teşekkür ederiz.",
  },
  {
    id: "graduation-pastel-sky",
    category: "Mezuniyet & Balo",
    name: "Pastel Gökyüzü & Kep Töreni",
    tagline: "Kep atma gururu, dostluklar ve geleceğe umutla bakış",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#f2f6fa",
    primaryColor: "#466b8e",
    secondaryColor: "#93b4d4",
    tertiaryColor: "#dce7f2",
    buttonColor: "#466b8e",
    buttonTextColor: "#ffffff",
    textColor: "#192633",
    accentColor: "#b8d1ea",
    fontFamily: "Prata",
    backgroundBlur: 6,
    welcomeMessage: "Mezuniyet balomuzun en gururlu anlarını ve kep atma fotoğraflarını paylaşın!",
    extraNote: "Geleceğe birlikte adım atıyoruz!",
  },
];
