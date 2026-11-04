"use client";

import { useState, useMemo } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  TABLE_CARD_TEMPLATES,
  CARD_CATEGORIES,
  CardTemplate,
  CardCategory,
} from "@/utils/tableCardTemplates";
import {
  Printer,
  Check,
  Share2,
  ExternalLink,
  Sparkles,
  Smartphone,
  Layers,
  Sliders,
  RotateCcw,
  Eye,
  Type,
} from "lucide-react";

export type CardFormat = "5x7" | "a5" | "a4" | "square" | "story";

interface TableCardStudioProps {
  slug?: string;
  initialTitle?: string;
  initialDate?: string;
  isStandalone?: boolean;
}

export default function TableCardStudio({
  slug = "demo-dugun",
  initialTitle = "Leyla & Can",
  initialDate = "24.10.2026",
  isStandalone = false,
}: TableCardStudioProps) {
  // Seçili kategori ve şablon
  const [selectedCategory, setSelectedCategory] = useState<CardCategory>("all");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    TABLE_CARD_TEMPLATES[0].id
  );
  const activeTemplate = useMemo(() => {
    return (
      TABLE_CARD_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
      TABLE_CARD_TEMPLATES[0]
    );
  }, [selectedTemplateId]);

  // Kart Formatı
  const [cardFormat, setCardFormat] = useState<CardFormat>("5x7");

  // Düzenlenebilir alanlar
  const [title, setTitle] = useState(initialTitle);
  const [headerBadge, setHeaderBadge] = useState(activeTemplate.headerBadge);
  const [instructionTitle, setInstructionTitle] = useState(
    activeTemplate.instructionTitle
  );
  const [eventDate, setEventDate] = useState(initialDate);
  const [hashtag, setHashtag] = useState(activeTemplate.defaultHashtag);
  const [step1Text, setStep1Text] = useState("Kameranızı Açın");
  const [step2Text, setStep2Text] = useState("QR Kodu Okutun");
  const [step3Text, setStep3Text] = useState("Fotoğrafları Yükleyin");

  // Renk özelleştirmeleri (şablondan türetilir, kullanıcı değiştirebilir)
  const [customBgColor, setCustomBgColor] = useState(activeTemplate.bgColor);
  const [customTextColor, setCustomTextColor] = useState(activeTemplate.textColor);
  const [customAccentColor, setCustomAccentColor] = useState(
    activeTemplate.accentColor
  );
  const [borderStyle, setBorderStyle] = useState(activeTemplate.borderStyle);

  // Link kopyalama feedback
  const [copiedGuestCard, setCopiedGuestCard] = useState(false);

  // Base URL
  const [origin] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : ""
  );

  // Şablon değiştiğinde varsayılan metin ve renkleri güncelle
  const handleSelectTemplate = (tpl: CardTemplate) => {
    setSelectedTemplateId(tpl.id);
    setHeaderBadge(tpl.headerBadge);
    setInstructionTitle(tpl.instructionTitle);
    setHashtag(tpl.defaultHashtag);
    setCustomBgColor(tpl.bgColor);
    setCustomTextColor(tpl.textColor);
    setCustomAccentColor(tpl.accentColor);
    setBorderStyle(tpl.borderStyle);
  };

  // Filtrelenmiş şablon listesi
  const filteredTemplates = useMemo(() => {
    if (selectedCategory === "all") return TABLE_CARD_TEMPLATES;
    return TABLE_CARD_TEMPLATES.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const targetQrUrl = `${origin || "https://etsy-event-photo-saas-production.up.railway.app"}/e/${slug}`;
  const digitalCardUrl = `${origin || "https://etsy-event-photo-saas-production.up.railway.app"}/e/${slug}/card`;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyDigitalLink = async () => {
    try {
      await navigator.clipboard.writeText(digitalCardUrl);
      setCopiedGuestCard(true);
      setTimeout(() => setCopiedGuestCard(false), 2200);
    } catch {
      // fallback
    }
  };

  const handleShareWhatsApp = () => {
    const text = `🎉 ${title} etkinliğimizin canlı fotoğraf albümüne siz de fotoğraflarınızı yükleyin!\n\nDijital Masa Kartımız & QR Kod:\n${digitalCardUrl}\n\nDoğrudan albüm linki:\n${targetQrUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
  };

  // Format CSS sınıfları
  const getFormatClasses = () => {
    switch (cardFormat) {
      case "5x7":
        return "w-full max-w-[360px] aspect-[5/7]";
      case "a5":
        return "w-full max-w-[380px] aspect-[148/210]";
      case "a4":
        return "w-full max-w-[420px] aspect-[210/297]";
      case "square":
        return "w-full max-w-[380px] aspect-square";
      case "story":
        return "w-full max-w-[340px] aspect-[9/16]";
      default:
        return "w-full max-w-[360px] aspect-[5/7]";
    }
  };

  return (
    <div className="space-y-6">
      {/* Yazdırma Modu İçin CSS İzolasyonu */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-isolated-card,
          #print-isolated-card * {
            visibility: visible !important;
          }
          #print-isolated-card {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 100% !important;
            max-width: 520px !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border-width: 1px !important;
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            z-index: 999999 !important;
          }
          header, footer, nav, button, .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* ÜST BİLGİ & DİJİTAL PAYLAŞIM ÇUBUĞU */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-950 text-white border border-zinc-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-amber-400 text-zinc-950">
              Stüdyo v2.0
            </span>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
              Masa Kartı & Dijital Davetiye Stüdyosu
            </h2>
          </div>
          <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
            İster masalarınıza <strong>5x7 inç veya A5</strong> tabela olarak bastırın, ister <strong>dijital kart linkinizi</strong> WhatsApp veya SMS ile misafirlerinize gönderin.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          <button
            type="button"
            onClick={handleCopyDigitalLink}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold border border-zinc-700 transition-all cursor-pointer"
            title="Misafirlerinize gönderebileceğiniz dijital masa kartı linki"
          >
            {copiedGuestCard ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Link Kopyalandı!</span>
              </>
            ) : (
              <>
                <Smartphone className="h-3.5 w-3.5 text-amber-400" />
                <span>Dijital Kart Linkini Kopyala</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-sm cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </button>

          <a
            href={`/e/${slug}/card`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-bold transition-all shadow-sm"
          >
            <Eye className="h-3.5 w-3.5 text-zinc-900" />
            <span>Canlı Gör</span>
          </a>
        </div>
      </div>

      {/* KATEGORİ FİLTRE BUTONLARI */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {CARD_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-zinc-900 text-white shadow-xs"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* ŞABLON SEÇİM IZGARASI (19 ŞABLON) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
          <span>Şablon Kütüphanesi ({filteredTemplates.length} Tasarım)</span>
          <span className="text-[11px] text-zinc-400">Canva bağlantıları ve canlı baskı desteği hazır</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {filteredTemplates.map((tpl) => {
            const isSelected = tpl.id === selectedTemplateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl)}
                style={{
                  backgroundColor: tpl.bgColor,
                  borderColor: isSelected ? "#09090b" : tpl.borderColor,
                }}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-28 relative transition-all cursor-pointer ${
                  isSelected
                    ? "ring-2 ring-zinc-950 ring-offset-2 shadow-md scale-[1.02]"
                    : "hover:border-zinc-400 hover:shadow-xs"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span
                      style={{ color: tpl.accentColor }}
                      className="text-[9px] font-bold uppercase tracking-wider line-clamp-1"
                    >
                      {tpl.categoryLabel}
                    </span>
                    {isSelected && (
                      <span className="h-4 w-4 rounded-full bg-zinc-950 text-white flex items-center justify-center text-[9px] shrink-0">
                        ✓
                      </span>
                    )}
                  </div>
                  <h4
                    style={{ color: tpl.textColor }}
                    className="text-xs font-bold leading-tight line-clamp-2"
                  >
                    {tpl.name}
                  </h4>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-black/5 text-[10px] text-zinc-500">
                  <span>{tpl.sizeLabel}</span>
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/10"
                    style={{ backgroundColor: tpl.accentColor }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ANA ÇALIŞMA ALANI: EDİTÖR + CANLI KART ÖNİZLEME */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
        {/* SOL: ÖZELLEŞTİRME PANELİ (5 Kolon) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Format Seçici */}
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2.5">
            <label className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-zinc-700" />
              <span>Kart / Tabela Formatı</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {[
                { id: "5x7" as CardFormat, label: "5x7 inç", sub: "Masa Kartı" },
                { id: "a5" as CardFormat, label: "A5", sub: "Stand" },
                { id: "a4" as CardFormat, label: "A4", sub: "Giriş Panosu" },
                { id: "square" as CardFormat, label: "1:1", sub: "Kare" },
                { id: "story" as CardFormat, label: "9:16", sub: "Story/Mobil" },
              ].map((fmt) => {
                const active = cardFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setCardFormat(fmt.id)}
                    className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                      active
                        ? "bg-zinc-900 text-white border-zinc-900 shadow-xs"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    <div className="text-xs font-bold">{fmt.label}</div>
                    <div className="text-[10px] opacity-75">{fmt.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Metin Düzenleme */}
          <div className="p-4 rounded-2xl bg-white border border-zinc-200 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold text-zinc-900 flex items-center gap-1.5 border-b border-zinc-100 pb-2">
              <Type className="h-3.5 w-3.5 text-zinc-700" />
              <span>Metin ve İçerik Düzenleme</span>
            </h3>

            <div className="space-y-2">
              <div>
                <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                  Etkinlik / Çift / Şirket Adı
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-zinc-200 focus:border-zinc-900 focus:outline-hidden font-medium"
                  placeholder="Leyla & Can"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                  Üst Rozet / Karşılama Sloganı
                </label>
                <input
                  type="text"
                  value={headerBadge}
                  onChange={(e) => setHeaderBadge(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-zinc-200 focus:border-zinc-900 focus:outline-hidden"
                  placeholder="DÜĞÜNÜMÜZDEN BİR KARE PAYLAŞIN"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                    Tarih
                  </label>
                  <input
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-zinc-200 focus:border-zinc-900 focus:outline-hidden"
                    placeholder="24.10.2026"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                    Hashtag / Masa No
                  </label>
                  <input
                    type="text"
                    value={hashtag}
                    onChange={(e) => setHashtag(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-zinc-200 focus:border-zinc-900 focus:outline-hidden font-mono"
                    placeholder="#LeylaCanEvleniyor"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-600 block mb-1">
                  Yönerge Başlığı
                </label>
                <input
                  type="text"
                  value={instructionTitle}
                  onChange={(e) => setInstructionTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-zinc-200 focus:border-zinc-900 focus:outline-hidden"
                  placeholder="Canlı Albüme Nasıl Fotoğraf Yüklenir?"
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-0.5">1. Adım</label>
                  <input
                    type="text"
                    value={step1Text}
                    onChange={(e) => setStep1Text(e.target.value)}
                    className="w-full px-2 py-1 text-[11px] rounded-lg border border-zinc-200 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-0.5">2. Adım</label>
                  <input
                    type="text"
                    value={step2Text}
                    onChange={(e) => setStep2Text(e.target.value)}
                    className="w-full px-2 py-1 text-[11px] rounded-lg border border-zinc-200 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-0.5">3. Adım</label>
                  <input
                    type="text"
                    value={step3Text}
                    onChange={(e) => setStep3Text(e.target.value)}
                    className="w-full px-2 py-1 text-[11px] rounded-lg border border-zinc-200 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Renk & Stil Özelleştirme */}
          <div className="p-4 rounded-2xl bg-white border border-zinc-200 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold text-zinc-900 flex items-center justify-between border-b border-zinc-100 pb-2">
              <span className="flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5 text-zinc-700" />
                <span>Renk & Çerçeve Stili</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setCustomBgColor(activeTemplate.bgColor);
                  setCustomTextColor(activeTemplate.textColor);
                  setCustomAccentColor(activeTemplate.accentColor);
                  setBorderStyle(activeTemplate.borderStyle);
                }}
                className="text-[11px] text-zinc-400 hover:text-zinc-700 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Sıfırla</span>
              </button>
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-zinc-600 block mb-1">
                  Arka Plan
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={customBgColor.startsWith("#") ? customBgColor : "#ffffff"}
                    onChange={(e) => setCustomBgColor(e.target.value)}
                    className="h-7 w-7 rounded-lg border border-zinc-200 cursor-pointer p-0.5"
                  />
                  <span className="text-[10px] font-mono text-zinc-500">{customBgColor}</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-zinc-600 block mb-1">
                  Metin Rengi
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={customTextColor.startsWith("#") ? customTextColor : "#18181b"}
                    onChange={(e) => setCustomTextColor(e.target.value)}
                    className="h-7 w-7 rounded-lg border border-zinc-200 cursor-pointer p-0.5"
                  />
                  <span className="text-[10px] font-mono text-zinc-500">{customTextColor}</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-zinc-600 block mb-1">
                  Vurgu / Altın
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={customAccentColor.startsWith("#") ? customAccentColor : "#c49a6c"}
                    onChange={(e) => setCustomAccentColor(e.target.value)}
                    className="h-7 w-7 rounded-lg border border-zinc-200 cursor-pointer p-0.5"
                  />
                  <span className="text-[10px] font-mono text-zinc-500">{customAccentColor}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-semibold text-zinc-600 block mb-1">
                Çerçeve Stili
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: "double", label: "Çift Çizgi" },
                  { id: "solid", label: "Düz" },
                  { id: "dashed", label: "Kesikli" },
                  { id: "minimal", label: "Minimal" },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setBorderStyle(st.id as CardTemplate["borderStyle"])}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium border text-center transition-all cursor-pointer ${
                      borderStyle === st.id
                        ? "bg-zinc-900 text-white border-zinc-900"
                        : "bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Canva & Destek Kutusu */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                <span>Canva ile Düzenleme</span>
              </span>
              <a
                href={activeTemplate.canvaUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-amber-800 hover:underline flex items-center gap-1"
              >
                <span>Canva&apos;da Aç</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="text-[11px] text-amber-900/80 leading-relaxed">
              Müşteriniz isterse bizim sistemimizde saniyeler içinde doğrudan baskı alabilir, isterse Canva şablon bağlantısıyla dilediği görseli veya fontu ekleyebilir.
            </p>
          </div>
        </div>

        {/* SAĞ: CANLI KART ÖNİZLEME (7 Kolon) */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-4">
          {/* Üst Aksiyonlar */}
          <div className="w-full flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-zinc-500" />
              <span>Canlı Baskı & Ekran Önizlemesi</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                title="Doğrudan Yazıcıdan Çıktı Al veya PDF Olarak Kaydet"
              >
                <Printer className="h-3.5 w-3.5 text-amber-400" />
                <span>Baskı Al / PDF Kaydet</span>
              </button>
            </div>
          </div>

          {/* İZOLASYONLU BASKI VE ÖNİZLEME KARTI */}
          <div
            id="print-isolated-card"
            style={{
              backgroundColor: customBgColor,
              color: customTextColor,
              borderColor: activeTemplate.borderColor,
            }}
            className={`${getFormatClasses()} rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden transition-all duration-300 border`}
          >
            {/* Dekoratif Çerçeve */}
            <div
              style={{
                borderColor: customAccentColor,
                borderStyle:
                  borderStyle === "double"
                    ? "double"
                    : borderStyle === "dashed"
                    ? "dashed"
                    : borderStyle === "minimal"
                    ? "none"
                    : "solid",
                borderWidth:
                  borderStyle === "minimal"
                    ? "0px"
                    : borderStyle === "double"
                    ? "4px"
                    : "1.5px",
              }}
              className="absolute inset-3 sm:inset-4 rounded-2xl pointer-events-none opacity-85"
            />

            {/* KART BAŞLIK BÖLÜMÜ */}
            <div className="text-center space-y-2 z-10 pt-2">
              {headerBadge && (
                <div className="inline-block">
                  <span
                    style={{
                      color: customAccentColor,
                      borderColor: `${customAccentColor}40`,
                    }}
                    className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border bg-white/40 backdrop-blur-xs"
                  >
                    {headerBadge}
                  </span>
                </div>
              )}

              <h1
                style={{
                  fontFamily: activeTemplate.fontFamily.includes("Playfair")
                    ? "var(--font-playfair), Georgia, serif"
                    : "inherit",
                }}
                className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight leading-tight px-2"
              >
                {title}
              </h1>

              {eventDate && (
                <p
                  style={{ color: activeTemplate.subTextColor }}
                  className="text-xs sm:text-sm font-medium tracking-wide"
                >
                  {eventDate}
                </p>
              )}
            </div>

            {/* QR KOD MERKEZİ */}
            <div className="flex flex-col items-center justify-center my-auto py-3 z-10 space-y-2.5">
              <div
                style={{
                  borderColor: `${customAccentColor}50`,
                }}
                className="p-3.5 sm:p-4 rounded-2xl bg-white shadow-xl border-2 flex items-center justify-center"
              >
                <QRCodeSVG
                  value={targetQrUrl}
                  size={cardFormat === "story" ? 130 : 150}
                  level="H"
                  fgColor="#09090b"
                  bgColor="#ffffff"
                  includeMargin={false}
                />
              </div>

              {hashtag && (
                <div
                  style={{ color: customAccentColor }}
                  className="text-xs sm:text-sm font-mono font-bold tracking-wider"
                >
                  {hashtag}
                </div>
              )}
            </div>

            {/* ADIM YÖNERGELERİ & ALT BİLGİ */}
            <div className="text-center space-y-2 z-10 pb-1">
              {instructionTitle && (
                <p className="text-[11px] sm:text-xs font-bold opacity-90">
                  {instructionTitle}
                </p>
              )}

              <div
                style={{
                  borderColor: `${customAccentColor}30`,
                }}
                className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-2 border-t text-[10px] sm:text-[11px]"
              >
                <div className="flex flex-col items-center">
                  <span
                    style={{
                      backgroundColor: `${customAccentColor}20`,
                      color: customAccentColor,
                    }}
                    className="h-4 w-4 rounded-full flex items-center justify-center font-bold text-[9px] mb-0.5"
                  >
                    1
                  </span>
                  <span className="opacity-80 font-medium leading-tight">
                    {step1Text}
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <span
                    style={{
                      backgroundColor: `${customAccentColor}20`,
                      color: customAccentColor,
                    }}
                    className="h-4 w-4 rounded-full flex items-center justify-center font-bold text-[9px] mb-0.5"
                  >
                    2
                  </span>
                  <span className="opacity-80 font-medium leading-tight">
                    {step2Text}
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <span
                    style={{
                      backgroundColor: `${customAccentColor}20`,
                      color: customAccentColor,
                    }}
                    className="h-4 w-4 rounded-full flex items-center justify-center font-bold text-[9px] mb-0.5"
                  >
                    3
                  </span>
                  <span className="opacity-80 font-medium leading-tight">
                    {step3Text}
                  </span>
                </div>
              </div>

              {/* Güven Veren Platform Notu */}
              <p
                style={{ color: activeTemplate.subTextColor }}
                className="text-[9px] opacity-70 tracking-tight pt-1"
              >
                Uygulama indirmeye gerek yoktur • Tüm telefonlarla uyumludur
              </p>
            </div>
          </div>

          {/* Kart Altı Hızlı İpuçları */}
          <div className="w-full max-w-[420px] p-3 rounded-xl bg-zinc-100 border border-zinc-200 text-[11px] text-zinc-600 flex items-center justify-between">
            <span>
              Hedef Link: <strong className="font-mono text-zinc-900">/e/{slug}</strong>
            </span>
            <span className="text-zinc-400">Canlı QR Kod Aktif</span>
          </div>
        </div>
      </div>
    </div>
  );
}
