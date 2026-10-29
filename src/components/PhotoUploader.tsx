"use client";

import { useState, useRef } from "react";
import { ThemeSettings, PhotoItem } from "@/types";
import { Camera, Upload, CheckCircle2, Loader2, Calendar, MessageSquareQuote } from "lucide-react";
import confetti from "canvas-confetti";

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
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [successCount, setSuccessCount] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    setSuccessCount(null);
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

    setUploading(true);
    setErrorMsg("");
    setProgress(5);

    let count = 0;
    const total = selectedFiles.length;

    try {
      for (let i = 0; i < total; i++) {
        const file = selectedFiles[i];
        const formData = new FormData();
        formData.append("file", file);
        if (uploaderName.trim()) {
          formData.append("uploader_name", uploaderName.trim());
        }

        const res = await fetch(`/api/events/${slug}/photos`, {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          throw new Error(errData?.error || "Fotoğraf yüklenemedi.");
        }

        const data = await res.json();
        if (onUploaded && data.photo) {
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

      setSuccessCount(count);
      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Yükleme hatası.";
      setErrorMsg(msg);
    } finally {
      setUploading(false);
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
        <div className="p-3 rounded-xl bg-rose-500/20 text-rose-200 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {successCount !== null && (
        <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-200 text-xs font-medium flex items-center justify-center gap-1.5">
          <CheckCircle2 className="h-4 w-4" />
          <span>{successCount} fotoğraf albüme eklendi!</span>
        </div>
      )}

      <form onSubmit={handleUploadSubmit} className="space-y-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
          disabled={uploading}
        />

        {selectedFiles.length === 0 ? (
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
        ) : (
          <div className="p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 space-y-3 text-left">
            <div className="flex items-center justify-between text-xs text-white/80">
              <span>{selectedFiles.length} fotoğraf seçildi</span>
              <button
                type="button"
                onClick={() => setSelectedFiles([])}
                className="text-white/60 hover:text-white"
              >
                Vazgeç
              </button>
            </div>

            <input
              type="text"
              placeholder="Adınız veya Masanız (Opsiyonel)"
              value={uploaderName}
              onChange={(e) => setUploaderName(e.target.value)}
              className="w-full rounded-xl bg-white/10 px-3 py-2 text-xs text-white placeholder-white/40 border border-white/10 focus:outline-none"
            />

            {uploading ? (
              <div className="py-2 text-center text-xs text-white flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Yükleniyor... %{progress}</span>
              </div>
            ) : (
              <button
                type="submit"
                style={{
                  backgroundColor: primaryBtnColor,
                  color: btnTextColor,
                }}
                className="w-full py-3 rounded-xl font-bold text-sm shadow-md hover:opacity-90 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>Albüme Gönder</span>
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
