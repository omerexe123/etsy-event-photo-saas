"use client";

import { useState, useRef, useEffect } from "react";
import { ThemeSettings, PackageType } from "@/types";
import {
  POPULAR_GOOGLE_FONTS,
  EVENT_TEMPLATES,
  EventTemplate,
  loadGoogleFontDynamic,
  PACKAGE_CURATED_BACKGROUNDS,
  getCuratedBackgroundsForPackage,
} from "@/utils/themePresets";
import { getPackageConfig, isStarterTier, getEventCategory } from "@/utils/packages";
import {
  Save,
  RefreshCw,
  Smartphone,
  Upload,
  CheckCircle2,
  Sliders,
  Palette,
  Type,
  Layers,
  Sparkles,
  Lock,
  ShieldCheck,
  Check,
} from "lucide-react";

interface ThemeCustomizerProps {
  slug: string;
  adminPassword: string;
  initialTheme: ThemeSettings;
  initialTitle: string;
  packageType?: PackageType;
  onSaved?: (newTheme: ThemeSettings, newTitle: string) => void;
}

export default function ThemeCustomizer({
  slug,
  adminPassword,
  initialTheme,
  initialTitle,
  packageType,
  onSaved,
}: ThemeCustomizerProps) {
  const [title, setTitle] = useState(initialTitle);
  const [theme, setTheme] = useState<ThemeSettings>({
    primaryColor: initialTheme.primaryColor || "#d4af37",
    secondaryColor: initialTheme.secondaryColor || "#f3e5ab",
    tertiaryColor: initialTheme.tertiaryColor || "#1e293b",
    backgroundColor: initialTheme.backgroundColor || "#080c16",
    textColor: initialTheme.textColor || "#f8fafc",
    welcomeTitle: initialTheme.welcomeTitle || `${initialTitle} Albümü`,
    welcomeMessage:
      initialTheme.welcomeMessage ||
      "Bu unutulmaz günümüzden yakaladığınız en güzel kareleri bizimle paylaşın.",
    extraNote: initialTheme.extraNote || "",
    eventDate: initialTheme.eventDate || "",
    buttonColor: initialTheme.buttonColor || "#d4af37",
    buttonTextColor: initialTheme.buttonTextColor || "#000000",
    accentColor: initialTheme.accentColor || "#fde68a",
    fontFamily: initialTheme.fontFamily || "Great Vibes",
    backgroundType: initialTheme.backgroundType || "image",
    backgroundImageUrl:
      initialTheme.backgroundImageUrl ||
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
    backgroundBlur: initialTheme.backgroundBlur ?? 5,
    paletteId: initialTheme.paletteId || "midnight-gold",
    templateId: initialTheme.templateId || "wedding-luxury-gold",
    requireModeration: initialTheme.requireModeration ?? false,
  });

  const [saving, setSaving] = useState(false);
  const [uploadingBg, setUploadingBg] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [customFontInput, setCustomFontInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Tümü");

  const bgInputRef = useRef<HTMLInputElement>(null);

  // Seçilen fontu dinamik olarak Google Fonts'tan yükle
  useEffect(() => {
    if (theme.fontFamily) {
      loadGoogleFontDynamic(theme.fontFamily);
    }
  }, [theme.fontFamily]);

  const applyTemplate = (template: EventTemplate) => {
    loadGoogleFontDynamic(template.fontFamily);
    setTheme((prev) => ({
      ...prev,
      templateId: template.id,
      backgroundColor: template.backgroundColor,
      primaryColor: template.primaryColor,
      secondaryColor: template.secondaryColor,
      tertiaryColor: template.tertiaryColor,
      buttonColor: template.buttonColor,
      buttonTextColor: template.buttonTextColor,
      textColor: template.textColor,
      accentColor: template.accentColor,
      fontFamily: template.fontFamily,
      backgroundType: "image",
      backgroundImageUrl: template.backgroundImageUrl,
      backgroundBlur: template.backgroundBlur,
      welcomeTitle: `${title} Albümüne Hoş Geldiniz`,
      welcomeMessage: template.welcomeMessage,
      extraNote: template.extraNote || prev.extraNote,
    }));
  };

  const handleCustomBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBg(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("admin_password", adminPassword);

      const res = await fetch(`/api/events/${slug}/background`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Görsel yüklenemedi.");
      }

      setTheme((prev) => ({
        ...prev,
        backgroundType: "image",
        backgroundImageUrl: data.imageUrl,
      }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Yükleme hatası";
      setErrorMsg(msg);
    } finally {
      setUploadingBg(false);
    }
  };

  const handleCustomFontSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFontInput.trim()) return;
    const fontName = customFontInput.trim();
    loadGoogleFontDynamic(fontName);
    setTheme((prev) => ({ ...prev, fontFamily: fontName }));
    setCustomFontInput("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSuccess(false);

    try {
      const res = await fetch(`/api/events/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          admin_password: adminPassword,
          theme_settings: theme,
          title,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Ayarlar kaydedilemedi.");
      }

      setSuccess(true);
      if (onSaved) {
        onSaved(theme, title);
      }
      setTimeout(() => setSuccess(false), 2500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Hata oluştu";
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  const isStarter = isStarterTier(packageType);
  const pkgConfig = getPackageConfig(packageType);
  const eventCategory = getEventCategory(packageType);

  const availableCategories = [
    "Tümü",
    "Düğün",
    "Nişan & Söz",
    "Kına & Bekarlığa Veda",
    "Yılbaşı",
    "Doğum Günü",
    "Gala & Parti",
    "Mezuniyet & Balo",
  ];

  const packageTemplates = isStarter ? [] : EVENT_TEMPLATES;

  const filteredTemplates =
    selectedCategory === "Tümü"
      ? packageTemplates
      : packageTemplates.filter((t) => t.category === selectedCategory);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Sol Panel: Özelleştirme Ayarları */}
      <div className="lg:col-span-7 bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 space-y-7 shadow-xs">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-medium flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            <span>Tüm tasarım ve renk değişiklikleri kaydedildi!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* STARTER PAKETİ İÇİN KISITLI TASARIM BİLGİ KUTUSU */}
          {isStarter && (
            <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-950 space-y-2 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-amber-700 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                    Başlangıç Paketi (Starter) - Kısıtlı Tasarım Modu
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                  Sabit Tema
                </span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                Başlangıç paketinde renk paleti, hazır şablonlar ve yazı tipleri konsept gereği sabittir. Etkinlik başlığınızı, tarihinizi, misafir notunuzu ve hazır arka planlarınızı aşağıdan dilediğiniz gibi güncelleyebilirsiniz. Dilediğiniz şablonu, özel renkleri ve Google Fonts yazı tiplerini kullanmak için <strong>Düğün, Yılbaşı veya Kurumsal</strong> pakete geçiş yapabilirsiniz.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-white border border-amber-200 shadow-2xs">
                  <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: theme.primaryColor }} title="Ana Renk" />
                  <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: theme.secondaryColor }} title="Vurgu Rengi" />
                  <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: theme.tertiaryColor }} title="Detay Rengi" />
                  <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: theme.backgroundColor }} title="Zemin Rengi" />
                </div>
                <span className="text-[11px] font-semibold text-amber-900">Sabit Sıcak Pastel Konsepti</span>
              </div>
            </div>
          )}

          {/* 1. Hazır Tasarım Şablonları */}
          {isStarter ? (
            <div className="space-y-2 opacity-65">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Hazır Tasarım Şablonları</span>
                </label>
                <span className="text-[10px] font-semibold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded flex items-center gap-1">
                  <Lock className="h-2.5 w-2.5" /> Başlangıç Paketinde Sabit
                </span>
              </div>
              <div className="p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50 text-xs text-zinc-500 flex items-center justify-between">
                <span>Varsayılan: Sıcak Pastel Şeftali & Vanilya Kutlama Teması</span>
                <span className="text-[10px] text-zinc-400 font-mono">Sabit</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-amber-600" />
                  <span>Hazır Tasarım Şablonları ({packageTemplates.length})</span>
                </label>
                <div className="flex flex-wrap gap-1">
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? "bg-zinc-900 text-white"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto p-1.5 rounded-2xl border border-zinc-200 bg-zinc-50/50">
                {filteredTemplates.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => applyTemplate(tmpl)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      theme.templateId === tmpl.id
                        ? "border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/40 font-semibold"
                        : "border-zinc-200 bg-white hover:border-zinc-300"
                    }`}
                  >
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 block w-fit mb-1">
                      {tmpl.category}
                    </span>
                    <p className="font-bold text-zinc-900 truncate">{tmpl.name}</p>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5" style={{ fontFamily: tmpl.fontFamily }}>
                      {tmpl.fontFamily}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. Google Fonts Kataloğu & Özel Font Girişi */}
          {isStarter ? (
            <div className="space-y-2 opacity-65">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Yazı Tipi (Google Fonts)</span>
                </label>
                <span className="text-[10px] font-semibold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded flex items-center gap-1">
                  <Lock className="h-2.5 w-2.5" /> Başlangıç Paketinde Sabit
                </span>
              </div>
              <div className="p-3 rounded-xl border border-zinc-200 bg-zinc-50 text-xs text-zinc-700 font-medium">
                {theme.fontFamily || "Playfair Display"}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                <Type className="h-4 w-4 text-indigo-600" />
                <span>Google Fonts (Tüm Fontlar)</span>
              </label>

              <div className="space-y-2">
                <select
                  value={theme.fontFamily}
                  onChange={(e) => {
                    loadGoogleFontDynamic(e.target.value);
                    setTheme({ ...theme, fontFamily: e.target.value });
                  }}
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs text-zinc-900 bg-white focus:outline-none focus:border-zinc-900 cursor-pointer"
                >
                  {POPULAR_GOOGLE_FONTS.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name} ({f.category})
                    </option>
                  ))}
                </select>

                {/* İstediğin Google Fontunu Yaz */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Veya Google Fonts'tan dilediğiniz font adını yazın..."
                    value={customFontInput}
                    onChange={(e) => setCustomFontInput(e.target.value)}
                    className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={handleCustomFontSubmit}
                    className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Uygula
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. Birincil, İkincil, Üçüncül, Arka Plan ve Metin Renk Seçenekleri & Pastel Paletler */}
          {isStarter ? (
            <div className="space-y-2 opacity-65">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Renk Paleti & Renk Seçiciler</span>
                </label>
                <span className="text-[10px] font-semibold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded flex items-center gap-1">
                  <Lock className="h-2.5 w-2.5" /> Başlangıç Paketinde Sabit
                </span>
              </div>
              <div className="flex items-center gap-2 p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50">
                <span className="h-5 w-5 rounded-md border border-black/10 shadow-xs" style={{ backgroundColor: theme.primaryColor }} title="Ana Renk" />
                <span className="h-5 w-5 rounded-md border border-black/10 shadow-xs" style={{ backgroundColor: theme.secondaryColor }} title="Vurgu Rengi" />
                <span className="h-5 w-5 rounded-md border border-black/10 shadow-xs" style={{ backgroundColor: theme.tertiaryColor }} title="Detay Rengi" />
                <span className="h-5 w-5 rounded-md border border-black/10 shadow-xs" style={{ backgroundColor: theme.backgroundColor }} title="Zemin Rengi" />
                <span className="text-xs text-zinc-500 ml-2">Sabit Pastel Konsept Renkleri</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                  <Palette className="h-4 w-4 text-amber-600" />
                  <span>Pastel Renk Paletleri & Detaylı Renk Seçiciler</span>
                </label>
                <span className="text-[10px] text-zinc-400 font-semibold uppercase">
                  Tek Tıkla Pastel Uygula
                </span>
              </div>

              {/* Hızlı Pastel Palet Seçicileri */}
              <div className="flex flex-wrap gap-1.5 pb-1">
                {[
                  {
                    name: "🌿 Adaçayı & Keten",
                    primary: "#546e55",
                    secondary: "#9bb59c",
                    tertiary: "#e1ebe0",
                    bg: "#f4f6f3",
                    text: "#202a21",
                  },
                  {
                    name: "🌸 Gül Kurusu & Kaşmir",
                    primary: "#9c5f6e",
                    secondary: "#d59fa9",
                    tertiary: "#f0dbe0",
                    bg: "#f9f4f5",
                    text: "#2b1b20",
                  },
                  {
                    name: "🍑 Şeftali & Vanilya",
                    primary: "#c86d51",
                    secondary: "#e6b09c",
                    tertiary: "#f3e3d9",
                    bg: "#faf5f0",
                    text: "#382923",
                  },
                  {
                    name: "❄️ Kar Mavisi & Buz",
                    primary: "#4f728c",
                    secondary: "#9ec0d6",
                    tertiary: "#deedf5",
                    bg: "#f0f5f9",
                    text: "#1d2933",
                  },
                  {
                    name: "🪻 Lavanta & Leylak",
                    primary: "#71638a",
                    secondary: "#b2a5c9",
                    tertiary: "#e5e0ee",
                    bg: "#f5f3f8",
                    text: "#262030",
                  },
                  {
                    name: "☕ Ilık Yulaf & Latte",
                    primary: "#9e6f54",
                    secondary: "#d4a991",
                    tertiary: "#ece0d6",
                    bg: "#f8f5f0",
                    text: "#32231a",
                  },
                ].map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() =>
                      setTheme({
                        ...theme,
                        primaryColor: p.primary,
                        buttonColor: p.primary,
                        secondaryColor: p.secondary,
                        accentColor: p.secondary,
                        tertiaryColor: p.tertiary,
                        backgroundColor: p.bg,
                        textColor: p.text,
                      })
                    }
                    className="px-2.5 py-1 rounded-xl text-[11px] font-semibold border border-zinc-200 hover:border-zinc-400 bg-white shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: p.primary }}
                    />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>

              {/* 5 Adet Detaylı Renk Seçici (Tüm Temaya Tam Müdahale) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50/50">
                {/* Birincil Renk (Buton) */}
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Birincil (Buton)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.primaryColor || theme.buttonColor || "#d4af37"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          primaryColor: e.target.value,
                          buttonColor: e.target.value,
                        })
                      }
                      className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-zinc-600">
                      {theme.primaryColor || theme.buttonColor}
                    </span>
                  </div>
                </div>

                {/* İkincil Renk (Vurgu) */}
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    İkincil (Vurgu)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.secondaryColor || theme.accentColor || "#f3e5ab"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          secondaryColor: e.target.value,
                          accentColor: e.target.value,
                        })
                      }
                      className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-zinc-600">
                      {theme.secondaryColor || theme.accentColor}
                    </span>
                  </div>
                </div>

                {/* Üçüncül Renk (Detay) */}
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Üçüncül (Detay)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.tertiaryColor || "#1e293b"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          tertiaryColor: e.target.value,
                        })
                      }
                      className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-zinc-600">
                      {theme.tertiaryColor || "#1e293b"}
                    </span>
                  </div>
                </div>

                {/* Arka Plan Rengi */}
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Zemin (Arka Plan)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.backgroundColor || "#f4f6f3"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          backgroundColor: e.target.value,
                        })
                      }
                      className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-zinc-600">
                      {theme.backgroundColor || "#f4f6f3"}
                    </span>
                  </div>
                </div>

                {/* Metin / Yazı Rengi */}
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Yazı & Başlık Rengi
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.textColor || "#202a21"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          textColor: e.target.value,
                        })
                      }
                      className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-zinc-600">
                      {theme.textColor || "#202a21"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. Arka Plan Resmi ve Bulanıklık (Blur) Ayarı */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
              <Sliders className="h-4 w-4 text-emerald-600" />
              <span>Arka Plan & Bulanıklık (Blur) Ayarı</span>
            </label>

            <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/50 space-y-4">
              {/* Blur Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-zinc-700">
                  <span>Arka Plan Blur Seviyesi</span>
                  <span className="font-mono text-amber-700 font-bold">
                    {theme.backgroundBlur ?? 5}px
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={theme.backgroundBlur ?? 5}
                  onChange={(e) =>
                    setTheme({
                      ...theme,
                      backgroundBlur: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full accent-amber-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-400">
                  <span>Net (0px)</span>
                  <span>Hafif (5px)</span>
                  <span>Orta (10px)</span>
                  <span>Yoğun (20px)</span>
                </div>
              </div>

              {/* Pakete Özel Sabit Hazır Arka Plan Resimleri */}
              <div className="space-y-2 pt-2 border-t border-zinc-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-700">
                    Paketinize Özel Hazır Sabit Resimler
                  </span>
                  <span className="text-[10px] text-zinc-400">1 Tıkla Seçin</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {getCuratedBackgroundsForPackage(packageType).map((bg) => {
                    const isSelected = (!bg.url && !theme.backgroundImageUrl) || (Boolean(bg.url) && theme.backgroundImageUrl === bg.url);
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => {
                          if (!bg.url) {
                            setTheme((prev) => ({
                              ...prev,
                              backgroundType: "color",
                              backgroundImageUrl: "",
                              backgroundColor: "#ffffff",
                            }));
                          } else {
                            setTheme((prev) => ({
                              ...prev,
                              backgroundType: "image",
                              backgroundImageUrl: bg.url,
                            }));
                          }
                        }}
                        className={`group relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer aspect-video flex flex-col justify-end text-left ${
                          isSelected
                            ? "border-zinc-900 ring-2 ring-zinc-900/20 shadow-md scale-[1.02]"
                            : "border-zinc-200 hover:border-zinc-400 opacity-80 hover:opacity-100"
                        }`}
                      >
                        {bg.url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={bg.thumb || bg.url}
                            alt={bg.name}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-white border border-zinc-200 flex flex-col items-center justify-center p-2 text-center">
                            <span className="text-xs font-bold text-zinc-900">Net Beyaz</span>
                            <span className="text-[9px] text-zinc-400">Sade Zemin</span>
                          </div>
                        )}

                        <div className="relative z-10 p-1.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent w-full">
                          <span className="text-[10px] font-semibold text-white block truncate leading-tight drop-shadow-sm">
                            {bg.name}
                          </span>
                        </div>
                        {isSelected && (
                          <div className="absolute top-1 right-1 h-4 w-4 rounded-full bg-zinc-900 text-white flex items-center justify-center shadow">
                            <Check className="h-2.5 w-2.5" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Özel Görsel Yükleme Butonu (Tüm Paketlerde Aktif) */}
              <div className="pt-2">
                <input
                  ref={bgInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCustomBgUpload}
                />
                <button
                  type="button"
                  onClick={() => bgInputRef.current?.click()}
                  disabled={uploadingBg}
                  className="w-full py-2.5 px-3 rounded-xl border border-dashed border-zinc-300 hover:border-zinc-900 bg-white text-xs font-semibold text-zinc-800 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  <Upload className="h-4 w-4 text-zinc-700" />
                  <span>
                    {uploadingBg
                      ? "Görsel Yükleniyor..."
                      : "Cihazımdan Kendi Arka Plan Resmimi Yükle"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* 5. Metinler */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                Etkinlik Başlığı
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                Etkinlik Tarihi
              </label>
              <input
                type="text"
                placeholder="Örn: 24 Ekim 2026"
                value={theme.eventDate || ""}
                onChange={(e) => setTheme({ ...theme, eventDate: e.target.value })}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-zinc-700 mb-1">
              Ekstra Not / Misafir Mesajı
            </label>
            <input
              type="text"
              placeholder="Örn: Gece 02:00'ye kadar yükleyebilirsiniz!"
              value={theme.extraNote || ""}
              onChange={(e) => setTheme({ ...theme, extraNote: e.target.value })}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
            />
          </div>

          {/* Kaydet Butonu */}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-2xl bg-zinc-900 text-white text-xs sm:text-sm font-bold shadow-md hover:bg-zinc-800 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {saving ? (
              <RefreshCw className="h-4 w-4 animate-spin text-amber-400" />
            ) : (
              <Save className="h-4 w-4 text-amber-400" />
            )}
            <span>Tüm Değişiklikleri Kaydet</span>
          </button>
        </form>
      </div>

      {/* Sağ Panel: Canlı Mobil Telefon Önizlemesi (Misafir Sayfası /e/[slug] ile Birebir Eşleşen Canlı Render) */}
      <div className="lg:col-span-5 flex flex-col items-center sticky top-24">
        <div className="w-full max-w-[340px] rounded-[44px] p-3 shadow-2xl border-4 border-zinc-800 bg-zinc-950">
          {/* Telefon Ekranı */}
          <div
            className="rounded-[34px] min-h-[580px] flex flex-col justify-between overflow-hidden relative text-center shadow-inner"
            style={{
              backgroundColor: theme.backgroundColor || "#f4f6f3",
              color: theme.textColor || "#202a21",
            }}
          >
            {/* Arka Plan Görseli ve Pastel Filtre Katmanı (GuestPageClient ile 1:1 Aynı) */}
            {theme.backgroundType === "image" && theme.backgroundImageUrl && (
              <div
                className="absolute inset-0 bg-cover bg-center pointer-events-none transition-all duration-500"
                style={{ backgroundImage: `url(${theme.backgroundImageUrl})` }}
              >
                <div
                  className="absolute inset-0 transition-all duration-300"
                  style={{
                    backgroundColor: theme.backgroundColor
                      ? `${theme.backgroundColor}d5`
                      : "rgba(244, 246, 243, 0.88)",
                    backdropFilter: `blur(${theme.backgroundBlur ?? 5}px)`,
                    WebkitBackdropFilter: `blur(${theme.backgroundBlur ?? 5}px)`,
                  }}
                />
              </div>
            )}

            {/* Telefon Çentiği / Dynamic Island */}
            <div className="relative z-20 pt-2 pb-1">
              <div className="w-20 h-3.5 bg-black/80 rounded-full mx-auto" />
            </div>

            {/* Üst Mini Bar */}
            <div className="relative z-10 px-4 py-2 flex items-center justify-between border-b border-black/5">
              <span
                className="text-[10px] font-bold tracking-wider uppercase truncate max-w-[170px]"
                style={{ color: theme.textColor || "inherit", opacity: 0.85 }}
              >
                {title || "Etkinlik Albümü"}
              </span>
              <div className="flex items-center gap-1 opacity-70">
                <span
                  className="p-1 rounded-md text-[9px]"
                  style={{
                    backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}40` : "rgba(0,0,0,0.06)",
                    color: theme.textColor || "inherit",
                  }}
                >
                  🔒
                </span>
              </div>
            </div>

            {/* Ana Gövde İçeriği */}
            <div className="relative z-10 flex-1 px-4 py-4 space-y-3 flex flex-col justify-center">
              {/* Tarih Rozeti */}
              {theme.eventDate && (
                <div className="flex justify-center">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs backdrop-blur-md"
                    style={{
                      backgroundColor: theme.secondaryColor ? `${theme.secondaryColor}30` : "rgba(0,0,0,0.06)",
                      color: theme.secondaryColor || theme.textColor || "#202a21",
                      border: `1px solid ${theme.secondaryColor ? `${theme.secondaryColor}60` : "rgba(0,0,0,0.12)"}`,
                    }}
                  >
                    📅 {theme.eventDate}
                  </span>
                </div>
              )}

              {/* Karşılama Başlığı (Seçilen Google Font ile) */}
              <h4
                className="text-xl sm:text-2xl font-bold leading-tight tracking-tight px-1"
                style={{
                  color: theme.textColor,
                  fontFamily: theme.fontFamily || "inherit",
                }}
              >
                {theme.welcomeTitle}
              </h4>

              {/* Alt Karşılama Mesajı */}
              {theme.welcomeMessage && (
                <p
                  className="text-[11px] leading-relaxed opacity-85 px-2"
                  style={{ color: theme.textColor }}
                >
                  {theme.welcomeMessage}
                </p>
              )}

              {/* Ekstra Not Kutusu */}
              {theme.extraNote && (
                <div
                  className="p-2 rounded-xl text-[10px] backdrop-blur-md shadow-xs"
                  style={{
                    backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}25` : "rgba(0,0,0,0.05)",
                    color: theme.textColor,
                    border: `1px dashed ${theme.tertiaryColor ? `${theme.tertiaryColor}70` : "rgba(0,0,0,0.15)"}`,
                  }}
                >
                  💬 {theme.extraNote}
                </div>
              )}

              {/* Fotoğraf Yükle Butonu */}
              <div className="pt-2">
                <div
                  className="w-full py-3 px-4 rounded-xl text-center text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: theme.primaryColor || theme.buttonColor,
                    color: theme.buttonTextColor || "#ffffff",
                  }}
                >
                  <span>📷 Fotoğraf Çek / Yükle</span>
                </div>
              </div>

              {/* Mini Fotoğraf Izgarası Simülasyonu */}
              <div className="pt-2">
                <div className="text-[9px] font-bold uppercase tracking-wider opacity-60 mb-1.5 text-left">
                  Canlı Fotoğraf Akışı
                </div>
                <div className="grid grid-cols-3 gap-1.5 opacity-90">
                  <div
                    className="aspect-square rounded-lg flex items-center justify-center text-[10px] font-medium shadow-xs"
                    style={{
                      backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}40` : "rgba(0,0,0,0.05)",
                      border: `1px solid ${theme.secondaryColor ? `${theme.secondaryColor}40` : "rgba(0,0,0,0.1)"}`,
                    }}
                  >
                    🌸
                  </div>
                  <div
                    className="aspect-square rounded-lg flex items-center justify-center text-[10px] font-medium shadow-xs"
                    style={{
                      backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}40` : "rgba(0,0,0,0.05)",
                      border: `1px solid ${theme.secondaryColor ? `${theme.secondaryColor}40` : "rgba(0,0,0,0.1)"}`,
                    }}
                  >
                    🥂
                  </div>
                  <div
                    className="aspect-square rounded-lg flex items-center justify-center text-[10px] font-medium shadow-xs"
                    style={{
                      backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}40` : "rgba(0,0,0,0.05)",
                      border: `1px solid ${theme.secondaryColor ? `${theme.secondaryColor}40` : "rgba(0,0,0,0.1)"}`,
                    }}
                  >
                    ✨
                  </div>
                </div>
              </div>
            </div>

            {/* Alt Telefon Çubuğu */}
            <div className="relative z-10 pb-2">
              <div className="w-24 h-1 rounded-full mx-auto opacity-30 bg-current" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
