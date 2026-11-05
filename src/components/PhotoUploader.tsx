"use client";

import { useState, useRef } from "react";
import { ThemeSettings, PhotoItem } from "@/types";
import { Camera, Upload, CheckCircle2, Loader2, Calendar, MessageSquareQuote, ShieldAlert, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import { optimizeImageClientSide } from "@/utils/imageOptimizer";

interface PhotoUploaderProps {
  slug: string;
  theme: ThemeSettings;
  onUploaded?: (newPhoto: PhotoItem) => void;
}

export default function PhotoUploader({
  slug,
  theme,
  onUploaded,
}: PhotoUploaderProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploaderName, setUploaderName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [kvkkConsent, setKvkkConsent] = useState(false);
  const [showKvkkDetails, setShowKvkkDetails] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    setSuccessMessage(null);
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;

    if (!kvkkConsent) {
      setErrorMsg("Lütfen devam etmeden önce KVKK & 72 saatlik veri imha onayını işaretleyin.");
      return;
    }

    setUploading(true);
    setErrorMsg("");
    setProgress(5);
    setStatusText("Görseller hazırlanıyor...");

    let count = 0;
    let pendingCount = 0;
    const total = selectedFiles.length;

    try {
      for (let i = 0; i < total; i++) {
        const rawFile = selectedFiles[i];
        
        // 1. İstemci Taraflı WebP Optimizasyonu ve Güvenlik/NSFW Taraması
        setOptimizing(true);
        setStatusText(`Fotoğraf ${i + 1}/${total} taranıyor ve hazırlanıyor...`);

        let fileToUpload: Blob | File = rawFile;
        let fileNameToUpload = rawFile.name;
        let isFlagged = false;

        try {
          const optResult = await optimizeImageClientSide(rawFile, {
            maxWidth: 1920,
            maxHeight: 1920,
            quality: 0.82,
          });

          // KESİN GÜVENLİK ENGELİ: Çıplaklık veya Müstehcenlik filtresine takıldıysa DERHAL REDDET!
          if (optResult.isLikelyExplicit) {
            throw new Error(
              `🛑 GÜVENLİK ENGELİ: "${rawFile.name}" adlı fotoğraf çıplaklık veya müstehcen içerik filtresine takıldı! Bu görsel sisteme yüklenemez.`
            );
          }

          fileToUpload = optResult.file;
          fileNameToUpload = optResult.fileName;
          isFlagged = false;
        } catch (optErr) {
          const errMsg = optErr instanceof Error ? optErr.message : String(optErr);
          // Güvenlik engeli fırlatılmışsa ASLA catch edip geçiştirme, işlemi derhal sonlandır!
          if (errMsg.includes("GÜVENLİK ENGELİ") || errMsg.includes("çıplaklık") || errMsg.includes("müstehcen")) {
            throw optErr;
          }
          console.warn("Optimizasyon atlandı, orijinal dosya kullanılıyor:", optErr);
          fileToUpload = rawFile;
          fileNameToUpload = rawFile.name;
        }

        setOptimizing(false);
        setStatusText(`Fotoğraf ${i + 1}/${total} yükleniyor...`);

        const formData = new FormData();
        formData.append("file", fileToUpload, fileNameToUpload);
        if (uploaderName.trim()) {
          formData.append("uploader_name", uploaderName.trim());
        }
        if (isFlagged) {
          formData.append("is_flagged", "true");
        }

        const res = await fetch(`/api/events/${slug}/photos`, {
          method: "POST",
          body: formData,
        });

        // Safari SyntaxError önleme: yanıtı önce text olarak oku, sonra güvenle JSON parse et
        const resText = await res.text();
        let data: { error?: string; photo?: PhotoItem; moderation?: { is_pending?: boolean } } | null = null;
        try {
          data = JSON.parse(resText);
        } catch {
          // JSON değilse
        }

        if (!res.ok) {
          throw new Error(data?.error || `Yükleme hatası (HTTP ${res.status})`);
        }

        if (data?.moderation?.is_pending) {
          pendingCount++;
        }

        if (onUploaded && data?.photo && !data.moderation?.is_pending) {
          onUploaded(data.photo);
        }

        count++;
        setProgress(Math.round((count / total) * 100));
      }

      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (c) {
        console.log(c);
      }

      if (pendingCount > 0) {
        setSuccessMessage(
          `${count} fotoğraf yüklendi. Güvenlik ve moderasyon politikası gereği onaylandıktan sonra canlı akışta görünecektir.`
        );
      } else {
        setSuccessMessage(`${count} fotoğraf başarıyla albüme eklendi!`);
      }

      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Yükleme hatası.";
      setErrorMsg(msg);
    } finally {
      setUploading(false);
      setOptimizing(false);
      setStatusText("");
    }
  };

  const primaryBtnColor = theme.primaryColor || theme.buttonColor || "#ffffff";
  const btnTextColor = theme.buttonTextColor || "#000000";

  return (
    <div className="w-full max-w-lg mx-auto text-center space-y-4">
      {/* Etkinlik Tarihi Rozeti */}
      {theme.eventDate && (
        <div className="flex justify-center">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md shadow-sm"
            style={{
              backgroundColor: theme.secondaryColor ? `${theme.secondaryColor}25` : "rgba(255,255,255,0.15)",
              color: theme.secondaryColor || theme.textColor || "#ffffff",
              border: `1px solid ${theme.secondaryColor ? `${theme.secondaryColor}50` : "rgba(255,255,255,0.25)"}`,
            }}
          >
            <Calendar className="h-3 w-3" />
            <span>{theme.eventDate}</span>
          </div>
        </div>
      )}

      {/* Başlık ve Alt Başlık */}
      <div className="space-y-1.5">
        <h2
          className="text-3xl sm:text-5xl font-bold tracking-tight"
          style={{
            color: theme.textColor || "#ffffff",
            fontFamily: theme.fontFamily || "inherit",
          }}
        >
          {theme.welcomeTitle}
        </h2>
        {theme.welcomeMessage && (
          <p className="text-xs sm:text-sm opacity-80 max-w-md mx-auto" style={{ color: theme.textColor }}>
            {theme.welcomeMessage}
          </p>
        )}
      </div>

      {/* Ekstra Not / Mesaj */}
      {theme.extraNote && (
        <div
          className="p-3 rounded-2xl text-xs max-w-md mx-auto backdrop-blur-md flex items-center justify-center gap-2 shadow-sm"
          style={{
            backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}20` : "rgba(255,255,255,0.08)",
            color: theme.textColor || "#ffffff",
            border: `1px dashed ${theme.tertiaryColor ? `${theme.tertiaryColor}60` : "rgba(255,255,255,0.25)"}`,
          }}
        >
          <MessageSquareQuote className="h-4 w-4 shrink-0 opacity-70" />
          <span className="font-medium">{theme.extraNote}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-600 text-white text-xs sm:text-sm font-semibold shadow-lg border border-red-700/50 flex items-center justify-center text-center leading-relaxed">
          <span>{errorMsg}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-lg border border-emerald-700/50 flex items-center justify-center gap-2 text-center leading-relaxed">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleUploadSubmit} className="space-y-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
          disabled={uploading}
        />

        {selectedFiles.length === 0 ? (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              style={{
                backgroundColor: primaryBtnColor,
                color: btnTextColor,
              }}
              className="w-full py-4 px-6 rounded-2xl font-bold text-base shadow-xl hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Camera className="h-5 w-5" />
              <span>Fotoğraf Seç veya Çek</span>
            </button>
            <p className="text-[11px] opacity-75">
              Fotoğraflar 72 saat sonra sistemden kalıcı olarak silinir.
            </p>
          </div>
        ) : (
          <div
            className="p-4 sm:p-5 rounded-3xl backdrop-blur-md space-y-3.5 text-left shadow-lg transition-all"
            style={{
              backgroundColor: theme.tertiaryColor ? `${theme.tertiaryColor}cc` : "rgba(255, 255, 255, 0.8)",
              borderColor: theme.secondaryColor ? `${theme.secondaryColor}60` : "rgba(0, 0, 0, 0.1)",
              borderWidth: "1px",
              color: theme.textColor || "#2c2825",
            }}
          >
            <div className="flex items-center justify-between text-xs font-semibold opacity-90">
              <span>{selectedFiles.length} fotoğraf seçildi</span>
              <button
                type="button"
                onClick={() => setSelectedFiles([])}
                className="opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
              >
                Vazgeç
              </button>
            </div>

            {/* Seçilen dosyalar listesi */}
            <div className="flex flex-wrap gap-1.5 py-1 max-h-24 overflow-y-auto">
              {selectedFiles.map((f, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium backdrop-blur-xs"
                  style={{
                    backgroundColor: theme.secondaryColor ? `${theme.secondaryColor}35` : "rgba(0,0,0,0.06)",
                    border: `1px solid ${theme.secondaryColor ? `${theme.secondaryColor}50` : "rgba(0,0,0,0.1)"}`,
                  }}
                >
                  <span className="truncate max-w-[130px]">{f.name}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="opacity-50 hover:opacity-100 cursor-pointer ml-1 text-xs"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <input
              type="text"
              placeholder="Adınız veya Masanız (Opsiyonel)"
              value={uploaderName}
              onChange={(e) => setUploaderName(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-xs placeholder:opacity-50 focus:outline-none transition-all"
              style={{
                backgroundColor: theme.backgroundColor ? `${theme.backgroundColor}90` : "rgba(255,255,255,0.7)",
                color: theme.textColor || "#2c2825",
                border: `1px solid ${theme.secondaryColor ? `${theme.secondaryColor}60` : "rgba(0,0,0,0.12)"}`,
              }}
            />

            {/* KVKK & 72 Saat Rıza Onayı (Tek Satır, Tıklanınca Açılır) */}
            <div className="pt-2 border-t border-black/5 text-[11px] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    required
                    checked={kvkkConsent}
                    onChange={(e) => setKvkkConsent(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer"
                  />
                  <span>KVKK ve 72 saatlik veri saklama koşullarını onaylıyorum</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowKvkkDetails(!showKvkkDetails)}
                  className="text-[10px] opacity-70 hover:opacity-100 underline cursor-pointer shrink-0"
                >
                  {showKvkkDetails ? "Kapat" : "Metni Oku"}
                </button>
              </div>

              {showKvkkDetails && (
                <div className="p-2.5 rounded-xl bg-black/5 text-[10px] leading-relaxed opacity-85 transition-all">
                  Yüklediğiniz fotoğraflar etkinlik sahibine iletilir ve canlı albümde gösterilir. KVKK ve gizlilik politikası gereği tüm fotoğraflar 72 saat sonra sistemden kalıcı olarak silinir.
                </div>
              )}
            </div>

            {uploading ? (
              <div className="py-2 text-center text-xs space-y-1.5">
                <div className="flex items-center justify-center gap-2 font-medium">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{statusText || `Yükleniyor... %${progress}`}</span>
                </div>
                <div
                  className="w-full h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: theme.secondaryColor ? `${theme.secondaryColor}40` : "rgba(0,0,0,0.1)" }}
                >
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: theme.primaryColor || "#546e55",
                    }}
                  />
                </div>
              </div>
            ) : (
              <button
                type="submit"
                disabled={!kvkkConsent}
                style={{
                  backgroundColor: primaryBtnColor,
                  color: btnTextColor,
                  opacity: !kvkkConsent ? 0.45 : 1,
                }}
                className="w-full py-3.5 rounded-2xl font-bold text-sm shadow-md hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <Upload className="h-4 w-4" />
                <span>Albüme Gönder (WebP Optimize)</span>
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
