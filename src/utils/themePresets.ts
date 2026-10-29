import { ThemeSettings } from "@/types";

export interface GoogleFontOption {
  name: string;
  category: "El Yazısı / Kaligrafi" | "Lüks Serif" | "Modern Sans" | "Gösterişli Display";
}

export const POPULAR_GOOGLE_FONTS: GoogleFontOption[] = [
  // 1. El Yazısı & Kaligrafi
  { name: "Great Vibes", category: "El Yazısı / Kaligrafi" },
  { name: "Dancing Script", category: "El Yazısı / Kaligrafi" },
  { name: "Alex Brush", category: "El Yazısı / Kaligrafi" },
  { name: "Pacifico", category: "El Yazısı / Kaligrafi" },
  { name: "Caveat", category: "El Yazısı / Kaligrafi" },
  { name: "Sacramento", category: "El Yazısı / Kaligrafi" },
  { name: "Parisienne", category: "El Yazısı / Kaligrafi" },
  { name: "Satisfy", category: "El Yazısı / Kaligrafi" },
  { name: "Allura", category: "El Yazısı / Kaligrafi" },
  { name: "Marck Script", category: "El Yazısı / Kaligrafi" },

  // 2. Lüks Serif
  { name: "Playfair Display", category: "Lüks Serif" },
  { name: "Cormorant Garamond", category: "Lüks Serif" },
  { name: "Cinzel", category: "Lüks Serif" },
  { name: "Lora", category: "Lüks Serif" },
  { name: "Merriweather", category: "Lüks Serif" },
  { name: "Bodoni Moda", category: "Lüks Serif" },
  { name: "Prata", category: "Lüks Serif" },
  { name: "EB Garamond", category: "Lüks Serif" },
  { name: "Cinzel Decorative", category: "Lüks Serif" },
  { name: "Marcellus", category: "Lüks Serif" },

  // 3. Modern Sans
  { name: "Plus Jakarta Sans", category: "Modern Sans" },
  { name: "Montserrat", category: "Modern Sans" },
  { name: "Poppins", category: "Modern Sans" },
  { name: "Outfit", category: "Modern Sans" },
  { name: "Inter", category: "Modern Sans" },
  { name: "Raleway", category: "Modern Sans" },
  { name: "Urbanist", category: "Modern Sans" },
  { name: "Manrope", category: "Modern Sans" },
  { name: "DM Sans", category: "Modern Sans" },
  { name: "Work Sans", category: "Modern Sans" },

  // 4. Gösterişli & Display
  { name: "Abril Fatface", category: "Gösterişli Display" },
  { name: "Bebas Neue", category: "Gösterişli Display" },
  { name: "Oswald", category: "Gösterişli Display" },
  { name: "Lobster", category: "Gösterişli Display" },
  { name: "Righteous", category: "Gösterişli Display" },
  { name: "Syne", category: "Gösterişli Display" },
  { name: "Playfair", category: "Gösterişli Display" },
  { name: "Shrikhand", category: "Gösterişli Display" },
];

// Google Fonts dinamik yükleme fonksiyonu (İstemci tarafında anında <head>'e enjekte eder)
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
  // 1. DÜĞÜN
  {
    id: "wedding-luxury-gold",
    category: "Düğün",
    name: "Lüks Salon & Şampanya Altını",
    tagline: "Kristal avizeler ve asil saray ışıltısı",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#070b14",
    primaryColor: "#d4af37",
    secondaryColor: "#f3e5ab",
    tertiaryColor: "#1e293b",
    buttonColor: "#d4af37",
    buttonTextColor: "#000000",
    textColor: "#f8fafc",
    accentColor: "#fde68a",
    fontFamily: "Great Vibes",
    backgroundBlur: 5,
    welcomeMessage: "En mutlu günümüzden yakaladığınız tüm unutulmaz anları albümümüze ekleyin.",
    extraNote: "Çiftimize ömür boyu saklayacağımız güzel bir not bırakabilirsiniz!",
  },
  {
    id: "wedding-botanical-garden",
    category: "Düğün",
    name: "Kır Düğünü & Botanik Bahçe",
    tagline: "Yeşillikler, beyaz çiçekler ve peri masalı",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#0a1510",
    primaryColor: "#10b981",
    secondaryColor: "#6ee7b7",
    tertiaryColor: "#132b20",
    buttonColor: "#10b981",
    buttonTextColor: "#ffffff",
    textColor: "#f0fdf4",
    accentColor: "#6ee7b7",
    fontFamily: "Playfair Display",
    backgroundBlur: 6,
    welcomeMessage: "Doğanın kucağında birlikte paylaştığımız her tebessümü bu albümde topluyoruz.",
    extraNote: "Fotoğraflarınız anında canlı ekranda görünecektir.",
  },
  {
    id: "wedding-sunset-boho",
    category: "Düğün",
    name: "Bohem Sahil & Gün Batımı",
    tagline: "Kumsal rüzgarı, sıcak terakota ve deniz",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#1c100b",
    primaryColor: "#ea580c",
    secondaryColor: "#fdba74",
    tertiaryColor: "#381d11",
    buttonColor: "#ea580c",
    buttonTextColor: "#ffffff",
    textColor: "#fff7ed",
    accentColor: "#fdba74",
    fontFamily: "Cormorant Garamond",
    backgroundBlur: 4,
    welcomeMessage: "Kumsalda gün batımına karşı kutladığımız bu özel günden yakaladığınız kareleri bekliyoruz.",
    extraNote: "Habersiz ve samimi kareler en sevdiklerimiz!",
  },
  {
    id: "wedding-royal-palace",
    category: "Düğün",
    name: "Kraliyet Sarayı & Beyaz Gül",
    tagline: "Saf beyaz mermer, tüller ve görkem",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#0f172a",
    primaryColor: "#e2e8f0",
    secondaryColor: "#94a3b8",
    tertiaryColor: "#1e293b",
    buttonColor: "#f8fafc",
    buttonTextColor: "#0f172a",
    textColor: "#ffffff",
    accentColor: "#cbd5e1",
    fontFamily: "Cinzel",
    backgroundBlur: 6,
    welcomeMessage: "Sonsuz aşka tanıklık ettiğiniz bu gecenin hatıralarını bizimle paylaşın.",
    extraNote: "Tüm fotoğraflar yüksek çözünürlükte arşivlenecektir.",
  },

  // 2. NİŞAN & SÖZ
  {
    id: "engagement-rose-candle",
    category: "Nişan & Söz",
    name: "Romantik Gül & Mum Işığı",
    tagline: "Kadife kırmızısı, loş mumlar ve sıcak ortam",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#160911",
    primaryColor: "#e11d48",
    secondaryColor: "#fda4af",
    tertiaryColor: "#331222",
    buttonColor: "#e11d48",
    buttonTextColor: "#ffffff",
    textColor: "#fff1f2",
    accentColor: "#fda4af",
    fontFamily: "Alex Brush",
    backgroundBlur: 5,
    welcomeMessage: "Geleceğe adım attığımız bu ilk gecemizde çektiğiniz fotoğrafları albümümüze ekleyin.",
    extraNote: "Birlikte çekildiğimiz güzel kareleri bekliyoruz!",
  },
  {
    id: "engagement-olive-rustic",
    category: "Nişan & Söz",
    name: "Zeytin Dalı & Rustik Nişan",
    tagline: "Doğal ahşap, zeytin yaprakları ve zarafet",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#0d1413",
    primaryColor: "#059669",
    secondaryColor: "#a7f3d0",
    tertiaryColor: "#142921",
    buttonColor: "#059669",
    buttonTextColor: "#ffffff",
    textColor: "#ecfdf5",
    accentColor: "#a7f3d0",
    fontFamily: "Cinzel",
    backgroundBlur: 5,
    welcomeMessage: "Ailemiz ve sevdiklerimizle kurduğumuz bu sıcak bağın tüm kareleri burada.",
    extraNote: "Masanızı ve güzel dileklerinizi eklemeyi unutmayın.",
  },

  // 3. KINA GECESİ & BEKARLIĞA VEDA
  {
    id: "henna-oriental-red",
    category: "Kına & Bekarlığa Veda",
    name: "Bordo Kadife & Altın Kına",
    tagline: "Geleneksel motifler, oryantal şıklık ve coşku",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#18060a",
    primaryColor: "#b91c1c",
    secondaryColor: "#facc15",
    tertiaryColor: "#3b0c14",
    buttonColor: "#b91c1c",
    buttonTextColor: "#ffffff",
    textColor: "#fff5f5",
    accentColor: "#fef08a",
    fontFamily: "Playfair Display",
    backgroundBlur: 5,
    welcomeMessage: "Kına gecemizin en eğlenceli ve duygusal karelerini canlı albümümüze gönderin!",
    extraNote: "Kına yakılırken çektiğiniz videoları da yükleyebilirsiniz.",
  },
  {
    id: "bachelorette-bride-party",
    category: "Kına & Bekarlığa Veda",
    name: "Bride to Be & Pembe Parti",
    tagline: "Pembe konfetiler, kokteyller ve kızlar gecesi",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#1a0815",
    primaryColor: "#ec4899",
    secondaryColor: "#f472b6",
    tertiaryColor: "#38102e",
    buttonColor: "#ec4899",
    buttonTextColor: "#ffffff",
    textColor: "#fdf2f8",
    accentColor: "#fbcfe8",
    fontFamily: "Dancing Script",
    backgroundBlur: 4,
    welcomeMessage: "Bekarlığa veda partimizin en çılgın anlarını hemen yükleyin kızlar!",
    extraNote: "Tüm fotoğraflar gelinimize özel arşivlenecektir.",
  },

  // 4. YILBAŞI
  {
    id: "newyear-fireworks-black",
    category: "Yılbaşı",
    name: "Gece Yarısı Havai Fişek & Altın",
    tagline: "Geri sayım, altın yağmuru ve yeni yıl coşkusu",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#06070a",
    primaryColor: "#f59e0b",
    secondaryColor: "#fbbf24",
    tertiaryColor: "#1e1b12",
    buttonColor: "#f59e0b",
    buttonTextColor: "#000000",
    textColor: "#ffffff",
    accentColor: "#fef08a",
    fontFamily: "Montserrat",
    backgroundBlur: 5,
    welcomeMessage: "Yeni yıla saniyeler kala ve gece boyunca çektiğiniz tüm kareleri ekrana gönderin!",
    extraNote: "Geri sayım anı videolarını yüklemeyi unutmayın!",
  },
  {
    id: "newyear-winter-snow",
    category: "Yılbaşı",
    name: "Kırmızı & Kar Büyüsü",
    tagline: "Noel ağaçları, çam kokusu ve karlı gece",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#170a0a",
    primaryColor: "#dc2626",
    secondaryColor: "#f87171",
    tertiaryColor: "#331111",
    buttonColor: "#dc2626",
    buttonTextColor: "#ffffff",
    textColor: "#fff5f5",
    accentColor: "#fecaca",
    fontFamily: "Playfair Display",
    backgroundBlur: 6,
    welcomeMessage: "Kadehlerin kalktığı bu büyülü gecenin her anını ölümsüzleştirin.",
    extraNote: "Mutlu yıllar dileriz!",
  },

  // 5. DOĞUM GÜNÜ
  {
    id: "birthday-neon-club",
    category: "Doğum Günü",
    name: "Neon Club & Gece Partisi",
    tagline: "Lazerler, neon mor ışıklar ve dans pisti",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#080512",
    primaryColor: "#a855f7",
    secondaryColor: "#c084fc",
    tertiaryColor: "#220e38",
    buttonColor: "#a855f7",
    buttonTextColor: "#ffffff",
    textColor: "#faf5ff",
    accentColor: "#e9d5ff",
    fontFamily: "Outfit",
    backgroundBlur: 4,
    welcomeMessage: "Dans pistinden ve partiden yakaladığınız tüm anları hemen akışa ekleyin!",
    extraNote: "İyi ki doğdun! Komik ve çılgın pozlar serbest.",
  },
  {
    id: "birthday-pastel-candy",
    category: "Doğum Günü",
    name: "Pastel Balonlar & Çiçekler",
    tagline: "Tatlı pastalar, neşeli sohbetler ve samimiyet",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#160d14",
    primaryColor: "#ec4899",
    secondaryColor: "#f472b6",
    tertiaryColor: "#331828",
    buttonColor: "#ec4899",
    buttonTextColor: "#ffffff",
    textColor: "#fdf2f8",
    accentColor: "#fbcfe8",
    fontFamily: "Dancing Script",
    backgroundBlur: 6,
    welcomeMessage: "Yeni bir yaşa adım atarken yanımda olan tüm dostlarımla anılarımızı topluyoruz.",
    extraNote: "Birlikte çekildiğimiz fotoğrafları yüklemeyi unutmayın!",
  },

  // 6. GALA & MEZUNİYET
  {
    id: "gala-emerald-black-tie",
    category: "Gala & Parti",
    name: "Zümrüt Prestij & Black Tie",
    tagline: "Kırmızı halı, resmi davet ve lüks gala",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#070d0b",
    primaryColor: "#059669",
    secondaryColor: "#34d399",
    tertiaryColor: "#0f2e21",
    buttonColor: "#059669",
    buttonTextColor: "#ffffff",
    textColor: "#f2fbf7",
    accentColor: "#a7f3d0",
    fontFamily: "Cinzel",
    backgroundBlur: 5,
    welcomeMessage: "Gala salonundan ve kırmızı halıdan yakaladığınız kareleri iletin.",
    extraNote: "Tüm fotoğraflar resmi arşiv olarak sunulacaktır.",
  },
  {
    id: "graduation-golden-stars",
    category: "Mezuniyet & Balo",
    name: "Mezuniyet & Altın Yıldızlar",
    tagline: "Kep atma, veda balosu ve yeni başlangıçlar",
    backgroundImageUrl:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80",
    backgroundColor: "#080c18",
    primaryColor: "#3b82f6",
    secondaryColor: "#93c5fd",
    tertiaryColor: "#132142",
    buttonColor: "#3b82f6",
    buttonTextColor: "#ffffff",
    textColor: "#eff6ff",
    accentColor: "#bfdbfe",
    fontFamily: "Prata",
    backgroundBlur: 5,
    welcomeMessage: "Mezuniyet gecemizin unutulmaz hatıralarını ve kep atma anlarını paylaşın!",
    extraNote: "Geleceğe birlikte adım atıyoruz!",
  },
];

export const DEFAULT_THEME: ThemeSettings = {
  primaryColor: "#d4af37",
  secondaryColor: "#f3e5ab",
  tertiaryColor: "#1e293b",
  backgroundColor: "#080c16",
  textColor: "#f8fafc",
  welcomeTitle: "Canlı Fotoğraf Albümümüze Hoş Geldiniz",
  welcomeMessage:
    "Bu unutulmaz günümüzden yakaladığınız en güzel ve doğal kareleri bizimle paylaşın.",
  extraNote: "Fotoğraflarınızı gün boyunca yükleyebilirsiniz!",
  eventDate: new Date().toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
  buttonColor: "#d4af37",
  buttonTextColor: "#000000",
  accentColor: "#f3e5ab",
  fontFamily: "Great Vibes",
  backgroundType: "image",
  backgroundImageUrl:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
  backgroundBlur: 5,
  paletteId: "midnight-gold",
  templateId: "wedding-luxury-gold",
};
