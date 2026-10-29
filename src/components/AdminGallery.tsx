"use client";

import { useState, useEffect, useCallback } from "react";
import { PhotoItem } from "@/types";
import {
  Download,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  Clock,
  User,
  AlertTriangle,
} from "lucide-react";

interface AdminGalleryProps {
  slug: string;
  adminPassword: string;
}

export default function AdminGallery({
  slug,
  adminPassword,
}: AdminGalleryProps) {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${slug}/photos`);
      const data = await res.json();
      if (res.ok) {
        setPhotos(data.photos || []);
      }
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const handleDownloadZip = async () => {
    if (photos.length === 0) return;
    setDownloadingZip(true);
    try {
      const url = `/api/events/${slug}/zip?password=${encodeURIComponent(adminPassword)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("İndirilemedi");

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${slug}-fotograflar.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    } catch {
      alert("ZIP indirme hatası");
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    setDeletingId(photoId);
    try {
      const res = await fetch(`/api/events/${slug}/photos/${photoId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_password: adminPassword }),
      });
      if (res.ok) {
        setPhotos((prev) => prev.filter((p) => p.id !== photoId));
        setConfirmDeleteId(null);
      }
    } catch {
      alert("Silme hatası");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Üst Kısım: Sayı & ZIP İndir Butonu */}
      <div className="flex items-center justify-between bg-white border border-zinc-200 rounded-2xl p-4">
        <span className="text-sm font-semibold text-zinc-800">
          Fotoğraflar ({photos.length})
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchPhotos}
            disabled={loading}
            className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            title="Yenile"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloadingZip || photos.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            <Download className="h-4 w-4 text-amber-400" />
            <span>{downloadingZip ? "İndiriliyor..." : "Tümünü ZIP İndir"}</span>
          </button>
        </div>
      </div>

      {/* Boş Durum */}
      {!loading && photos.length === 0 && (
        <div className="text-center py-12 border border-dashed border-zinc-200 rounded-2xl text-xs text-zinc-400">
          Henüz yüklenmiş fotoğraf yok.
        </div>
      )}

      {/* Fotoğraf Grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="group relative aspect-square rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.image_url}
                alt="Fotoğraf"
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <a
                  href={photo.image_url}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg bg-white/90 text-black hover:bg-white"
                >
                  <Download className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(photo.id)}
                  className="p-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Silme Onayı */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xs rounded-2xl bg-white p-5 space-y-3 text-center">
            <h4 className="text-sm font-bold text-zinc-900">Fotoğrafı Sil?</h4>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => handleDeletePhoto(confirmDeleteId)}
                className="flex-1 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white"
              >
                Sil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
