"use client";

import { useState, useRef, useEffect } from "react";
import { ThemeSettings, PackageType } from "@/types";
import {
  POPULAR_GOOGLE_FONTS,
  EVENT_TEMPLATES,
  EventTemplate,
  loadGoogleFontDynamic,
} from "@/utils/themePresets";
import { getPackageConfig } from "@/utils/packages";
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

  const pkgConfig = getPackageConfig(packageType);

  const availableCategories = pkgConfig.allowedCategories.includes("all")
    ? [
        "Tümü",
        "Düğün",
        "Nişan & Söz",
        "Kına & Bekarlığa Veda",
        "Yılbaşı",
        "Doğum Günü",
        "Gala & Parti",
        "Mezuniyet & Balo",
      ]
    : ["Tümü", ...pkgConfig.allowedCategories];

  const packageTemplates = pkgConfig.allowedCategories.includes("all")
    ? EVENT_TEMPLATES
    : EVENT_TEMPLATES.filter((t) => pkgConfig.allowedCategories.includes(t.category));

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
          {/* 1. Hazır Tasarım Şablonları */}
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
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all ${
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
                  className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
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

          {/* 2. Google Fonts Kataloğu & Özel Font Girişi */}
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
                className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs text-zinc-900 bg-white focus:outline-none focus:border-zinc-900"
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
                  className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold shrink-0"
                >
                  Uygula
                </button>
              </div>
            </div>
          </div>

          {/* 3. Birincil, İkincil, Üçüncül Renk Seçenekleri */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
              <Palette className="h-4 w-4 text-amber-600" />
              <span>Renk Paleti (Birincil, İkincil, Üçüncül)</span>
            </label>

            <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50/50">
              {/* Birincil Renk */}
              <div>
                <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                  Birincil Renk (Buton)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.primaryColor || theme.buttonColor}
                    onChange={(e) =>
                      setTheme({
                        ...theme,
                        primaryColor: e.target.value,
                        buttonColor: e.target.value,
                      })
                    }
                    className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                  />
                  <span className="text-[11px] font-mono text-zinc-600">
                    {theme.primaryColor || theme.buttonColor}
                  </span>
                </div>
              </div>

              {/* İkincil Renk */}
              <div>
                <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                  İkincil Renk (Rozet/Vurgu)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.secondaryColor || theme.accentColor}
                    onChange={(e) =>
                      setTheme({
                        ...theme,
                        secondaryColor: e.target.value,
                        accentColor: e.target.value,
                      })
                    }
                    className="h-8 w-8 rounded-lg border border-zinc-300 cursor-pointer bg-transparent"
                  />
                  <span className="text-[11px] font-mono text-zinc-600">
                    {theme.secondaryColor || theme.accentColor}
                  </span>
                </div>
              </div>

              {/* Üçüncül Renk */}
              <div>
                <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                  Üçüncül Renk (Detay)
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
                  <span className="text-[11px] font-mono text-zinc-600">
                    {theme.tertiaryColor || "#1e293b"}
                  </span>
                </div>
              </div>
            </div>
          </div>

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

              {/* Özel Görsel Yükleme Butonu */}
              <div className="pt-2">
                {pkgConfig.canUploadCustomBg ? (
                  <>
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
                      className="w-full py-2.5 px-3 rounded-xl border border-dashed border-zinc-300 hover:border-zinc-900 bg-white text-xs font-semibold text-zinc-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Upload className="h-4 w-4 text-amber-600" />
                      <span>
                        {uploadingBg
                          ? "Görsel Yükleniyor..."
                          : "Cihazımdan Kendi Arka Plan Resmimi Yükle"}
                      </span>
                    </button>
                  </>
                ) : (
                  <div className="p-3 rounded-2xl bg-zinc-100 border border-zinc-200 text-xs text-zinc-600 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-zinc-400 shrink-0" />
                      <span>
                        Özel Arka Plan Yükleme: <strong>Mega Bundle VIP</strong> lisansına özeldir.
                      </span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400 shrink-0">
                      VIP Kilitli
                    </span>
                  </div>
                )}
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

      {/* Sağ Panel: Canlı Mobil Telefon Önizlemesi */}
      <div className="lg:col-span-5 flex flex-col items-center sticky top-24">
        <div className="w-full max-w-[310px] rounded-[40px] p-3 shadow-2xl border-4 border-zinc-850 bg-zinc-950">
          <div
            className="rounded-[30px] min-h-[520px] p-4 flex flex-col justify-between overflow-hidden relative text-center"
            style={{
              backgroundColor: theme.backgroundColor || "#080c16",
              backgroundImage:
                theme.backgroundType === "image" && theme.backgroundImageUrl
                  ? `url(${theme.backgroundImageUrl})`
                  : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            {/* Arka Plan Görseli Bulanıklık (Blur) Katmanı */}
            {theme.backgroundType === "image" && theme.backgroundImageUrl && (
              <div
                className="absolute inset-0 bg-black/60 pointer-events-none transition-all duration-300"
                style={{
                  backdropFilter: `blur(${theme.backgroundBlur ?? 5}px)`,
                  WebkitBackdropFilter: `blur(${theme.backgroundBlur ?? 5}px)`,
                }}
              />
            )}

            {/* İçerik */}
            <div className="relative z-10 space-y-3 mt-3">
              <div className="w-20 h-3 bg-black/70 rounded-full mx-auto mb-2" />

              {/* Tarih Rozeti (İkincil Renk Vurgusu) */}
              {theme.eventDate && (
                <span
                  className="inline-block px-3 py-1 rounded-full text-[10px] font-bold border border-white/20 shadow-xs"
                  style={{
                    backgroundColor: theme.secondaryColor ? `${theme.secondaryColor}25` : "rgba(255,255,255,0.1)",
                    color: theme.secondaryColor || theme.accentColor || "#fde68a",
                  }}
                >
                  {theme.eventDate}
                </span>
              )}

              {/* Başlık (Seçilen Google Font ile) */}
              <h4
                className="text-2xl font-bold leading-tight"
                style={{
                  color: theme.textColor,
                  fontFamily: theme.fontFamily,
                }}
              >
                {theme.welcomeTitle}
              </h4>

              {/* Ekstra Not */}
              {theme.extraNote && (
                <p className="text-[10px] opacity-80 px-2 font-sans" style={{ color: theme.textColor }}>
                  {theme.extraNote}
                </p>
              )}
            </div>

            {/* Buton (Birincil Renk) */}
            <div className="relative z-10 space-y-2">
              <div
                className="w-full py-3 rounded-xl text-center text-xs font-bold shadow-lg transition-transform hover:scale-[1.02]"
                style={{
                  backgroundColor: theme.primaryColor || theme.buttonColor,
                  color: theme.buttonTextColor || "#000000",
                }}
              >
                Fotoğraf Seç veya Çek
              </div>

              {/* Üçüncül Renk Çizgi Rozeti */}
              <div
                className="h-1 w-12 rounded-full mx-auto opacity-70"
                style={{ backgroundColor: theme.tertiaryColor || "#38bdf8" }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
