"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { PhotoItem } from "@/types";
import {
  Download,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle,
  XCircle,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Loader2,
  CheckCheck,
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
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [approvingAll, setApprovingAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<"all" | "pending" | "approved">("all");

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${slug}/photos?all=true`);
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

  const pendingPhotos = useMemo(
    () => photos.filter((p) => p.is_approved === false),
    [photos]
  );
  const approvedPhotos = useMemo(
    () => photos.filter((p) => p.is_approved !== false),
    [photos]
  );

  const displayedPhotos = useMemo(() => {
    if (filterTab === "pending") return pendingPhotos;
    if (filterTab === "approved") return approvedPhotos;
    return photos;
  }, [filterTab, photos, pendingPhotos, approvedPhotos]);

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

  const handleToggleApprove = async (photoId: string, currentStatus: boolean) => {
    setActionLoadingId(photoId);
    try {
      const res = await fetch(`/api/events/${slug}/photos/${photoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          admin_password: adminPassword,
          is_approved: !currentStatus,
        }),
      });

      if (res.ok) {
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === photoId ? { ...p, is_approved: !currentStatus } : p
          )
        );
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.error || "Güncelleme hatası");
      }
    } catch {
      alert("Bağlantı hatası");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleApproveAll = async () => {
    if (pendingPhotos.length === 0) return;
    setApprovingAll(true);
    try {
      const res = await fetch(`/api/events/${slug}/photos/approve-all`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_password: adminPassword }),
      });

      if (res.ok) {
        setPhotos((prev) => prev.map((p) => ({ ...p, is_approved: true })));
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.error || "Toplu onay hatası");
      }
    } catch {
      alert("Toplu onaylama başarısız oldu");
    } finally {
      setApprovingAll(false);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    setActionLoadingId(photoId);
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
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Üst Kısım: Sayı, İndirme ve Filtre Sekmeleri */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-zinc-200 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2">
          {/* Sekmeler */}
          <div className="flex items-center p-1 bg-zinc-100 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFilterTab("all")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterTab === "all"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Tümü ({photos.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("pending")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all ${
                filterTab === "pending"
                  ? "bg-white text-amber-700 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <span>Onay Bekleyenler</span>
              {pendingPhotos.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                  {pendingPhotos.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("approved")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterTab === "approved"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Onaylanan ({approvedPhotos.length})
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {pendingPhotos.length > 0 && (
            <button
              type="button"
              onClick={handleApproveAll}
              disabled={approvingAll}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>{approvingAll ? "Onaylanıyor..." : `Tümünü Onayla (${pendingPhotos.length})`}</span>
            </button>
          )}

          <button
            type="button"
            onClick={fetchPhotos}
            disabled={loading}
            className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors cursor-pointer"
            title="Yenile"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloadingZip || photos.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-amber-400" />
            <span>{downloadingZip ? "İndiriliyor..." : "ZIP İndir"}</span>
          </button>
        </div>
      </div>

      {/* Boş Durum */}
      {!loading && displayedPhotos.length === 0 && (
        <div className="text-center py-12 border border-dashed border-zinc-200 rounded-2xl text-xs text-zinc-400 space-y-1">
          <ImageIcon className="h-8 w-8 mx-auto text-zinc-300 stroke-[1.5]" />
          <p className="font-medium text-zinc-600">
            {filterTab === "pending"
              ? "Onay bekleyen şüpheli veya yeni fotoğraf yok."
              : "Henüz gösterilecek fotoğraf bulunmuyor."}
          </p>
        </div>
      )}

      {/* Fotoğraf Grid */}
      {displayedPhotos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {displayedPhotos.map((photo) => {
            const isApproved = photo.is_approved !== false;
            const isFlagged = Boolean(photo.is_flagged);
            const isActionLoading = actionLoadingId === photo.id;

            return (
              <div
                key={photo.id}
                className={`group relative aspect-square rounded-2xl overflow-hidden bg-zinc-100 border transition-all ${
                  !isApproved
                    ? "border-amber-400 ring-2 ring-amber-400/30"
                    : "border-zinc-200 hover:border-zinc-300"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.image_url}
                  alt={photo.caption || "Fotoğraf"}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />

                {/* Rozetler (Badge) */}
                <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none z-10">
                  {!isApproved && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold shadow-sm">
                      <ShieldAlert className="h-3 w-3" />
                      <span>Onay Bekliyor</span>
                    </span>
                  )}
                  {isFlagged && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold shadow-sm">
                      <AlertTriangle className="h-3 w-3" />
                      <span>Şüpheli İçerik</span>
                    </span>
                  )}
                </div>

                {/* Hover Aksiyon Katmanı */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2.5 z-20">
                  <div className="text-[11px] text-white/90 truncate">
                    {photo.uploader_name || "Misafir"}
                  </div>

                  <div className="flex items-center justify-center gap-1.5">
                    {/* Onayla / Kaldır Butonu */}
                    <button
                      type="button"
                      onClick={() => handleToggleApprove(photo.id, isApproved)}
                      disabled={isActionLoading}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        isApproved
                          ? "bg-white/20 text-white hover:bg-white/30"
                          : "bg-emerald-500 text-white hover:bg-emerald-600 shadow-md"
                      }`}
                      title={isApproved ? "Canlı Duvar Onayını Kaldır" : "Fotoğrafı Onayla ve Duvara Yansıt"}
                    >
                      {isActionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isApproved ? (
                        <XCircle className="h-4 w-4" />
                      ) : (
                        <CheckCircle className="h-4 w-4" />
                      )}
                    </button>

                    {/* İndir */}
                    <a
                      href={photo.image_url}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-white/20 text-white hover:bg-white/30 transition-colors"
                      title="Orijinali İndir"
                    >
                      <Download className="h-4 w-4" />
                    </a>

                    {/* Sil */}
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(photo.id)}
                      disabled={isActionLoading}
                      className="p-2 rounded-xl bg-rose-600/80 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                      title="Sil"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Silme Onayı Dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-2xl bg-white p-5 space-y-3 text-center shadow-xl">
            <h4 className="text-sm font-bold text-zinc-900">Bu fotoğraf silinsin mi?</h4>
            <p className="text-xs text-zinc-500">Bu işlem geri alınamaz ve dosya depolama alanından tamamen kaldırılır.</p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => handleDeletePhoto(confirmDeleteId)}
                className="flex-1 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 transition-colors cursor-pointer"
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
