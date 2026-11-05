"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Shield,
  KeyRound,
  Layers,
  Image as ImageIcon,
  HardDrive,
  Users,
  Search,
  ExternalLink,
  CheckCircle2,
  Trash2,
  Tv,
  Lock,
  Copy,
  Check,
  Plus,
  RefreshCw,
  LogOut,
  AlertTriangle,
  Loader2,
  FileText,
  Eye,
  EyeOff,
  Filter,
} from "lucide-react";
import { PackageType } from "@/types";
import { PACKAGES } from "@/utils/packages";
import { MasterEventItem, MasterLicenseItem } from "@/utils/db/sqlite";

export default function MasterAdminPage() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Veri State'leri
  const [events, setEvents] = useState<MasterEventItem[]>([]);
  const [licenses, setLicenses] = useState<MasterLicenseItem[]>([]);
  const [stats, setStats] = useState<{
    totalEvents: number;
    totalPhotos: number;
    totalLicenses: number;
    usedLicenses: number;
    estimatedStorageMB: number;
  } | null>(null);

  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<"events" | "licenses">("events");

  // Arama & Filtreleme
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPkgFilter, setSelectedPkgFilter] = useState<string>("all");
  const [licenseFilter, setLicenseFilter] = useState<"all" | "unused" | "used">("all");

  // Lisans Üretme Modal State'leri
  const [showGenModal, setShowGenModal] = useState(false);
  const [genPackage, setGenPackage] = useState<PackageType>("starter");
  const [genCount, setGenCount] = useState(5);
  const [generating, setGenerating] = useState(false);

  // Paket Değiştirme State
  const [editingEventSlug, setEditingEventSlug] = useState<string | null>(null);
  const [newPkgValue, setNewPkgValue] = useState<PackageType>("wedding");
  const [updatingPkg, setUpdatingPkg] = useState(false);

  // Silme Onay State
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Şifre Gösterme
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Etsy Sipariş Simülatörü
  const [testOrderPkg, setTestOrderPkg] = useState<PackageType>("wedding");
  const [testOrderId, setTestOrderId] = useState("");
  const [simulatingOrder, setSimulatingOrder] = useState(false);
  const [simulationResult, setSimulationResult] = useState<{ success: boolean; key: string } | null>(null);

  const handleSimulateEtsyOrder = async () => {
    const rawId = testOrderId.trim() || `ETSY-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    setSimulatingOrder(true);
    setSimulationResult(null);
    try {
      const res = await fetch("/api/webhooks/etsy?secret=etsy_secret_2026", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: rawId,
          package_type: testOrderPkg,
          buyer_email: "test_alici@etsy.com",
        }),
      });
      const data = await res.json();
      if (res.ok && data.license) {
        setSimulationResult({ success: true, key: data.license.license_key });
        setTestOrderId("");
        fetchData();
      } else {
        alert(data.error || "Simülasyon hatası");
      }
    } catch {
      alert("Bağlantı hatası");
    } finally {
      setSimulatingOrder(false);
    }
  };

  // Giriş Doğrulama
  const verifyMasterPassword = async (passToVerify: string) => {
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/master/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ master_password: passToVerify }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Hatalı yönetici şifresi");
      }
      setIsAuthenticated(true);
      sessionStorage.setItem("master_auth_key", passToVerify);
      setPassword(passToVerify);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Giriş başarısız";
      setAuthError(msg);
      setIsAuthenticated(false);
      sessionStorage.removeItem("master_auth_key");
    } finally {
      setAuthLoading(false);
      setAuthChecking(false);
    }
  };

  useEffect(() => {
    const cachedKey = sessionStorage.getItem("master_auth_key");
    if (cachedKey) {
      verifyMasterPassword(cachedKey);
    } else {
      setAuthChecking(false);
    }
  }, []);

  // Verileri Çekme
  const fetchData = useCallback(async () => {
    if (!password) return;
    setLoadingData(true);
    try {
      // 1. Etkinlikler ve İstatistikler
      const resEvents = await fetch(`/api/master/events?key=${encodeURIComponent(password)}`);
      if (resEvents.ok) {
        const data = await resEvents.json();
        setEvents(data.events || []);
        if (data.stats) setStats(data.stats);
      }

      // 2. Lisanslar
      const resLicenses = await fetch(`/api/master/licenses?key=${encodeURIComponent(password)}`);
      if (resLicenses.ok) {
        const data = await resLicenses.json();
        setLicenses(data.licenses || []);
      }
    } catch (err) {
      console.error("Veri yüklenemedi:", err);
    } finally {
      setLoadingData(false);
    }
  }, [password]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    verifyMasterPassword(password.trim());
  };

  const handleLogout = () => {
    sessionStorage.removeItem("master_auth_key");
    setIsAuthenticated(false);
    setPassword("");
  };

  // Toplu Lisans Üretme
  const handleGenerateLicenses = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/master/licenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${password}`,
        },
        body: JSON.stringify({
          package_type: genPackage,
          count: genCount,
        }),
      });

      if (res.ok) {
        setShowGenModal(false);
        fetchData();
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.error || "Lisans üretilemedi");
      }
    } catch {
      alert("Bağlantı hatası");
    } finally {
      setGenerating(false);
    }
  };

  // Paket Güncelleme
  const handleUpdatePackage = async (slug: string) => {
    setUpdatingPkg(true);
    try {
      const res = await fetch("/api/master/events", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${password}`,
        },
        body: JSON.stringify({
          slug,
          package_type: newPkgValue,
        }),
      });

      if (res.ok) {
        setEvents((prev) =>
          prev.map((ev) => (ev.slug === slug ? { ...ev, package_type: newPkgValue } : ev))
        );
        setEditingEventSlug(null);
      } else {
        alert("Paket güncellenemedi");
      }
    } catch {
      alert("Hata oluştu");
    } finally {
      setUpdatingPkg(false);
    }
  };

  // Etkinlik Silme
  const handleDeleteEvent = async () => {
    if (!deleteSlug) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/master/events", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${password}`,
        },
        body: JSON.stringify({ slug: deleteSlug }),
      });

      if (res.ok) {
        setEvents((prev) => prev.filter((ev) => ev.slug !== deleteSlug));
        setDeleteSlug(null);
      } else {
        alert("Etkinlik silinemedi");
      }
    } catch {
      alert("Hata oluştu");
    } finally {
      setDeleting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Filtrelenmiş Etkinlikler
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesSearch =
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ev.license_key && ev.license_key.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesPkg = selectedPkgFilter === "all" || ev.package_type === selectedPkgFilter;
      return matchesSearch && matchesPkg;
    });
  }, [events, searchQuery, selectedPkgFilter]);

  // Filtrelenmiş Lisanslar
  const filteredLicenses = useMemo(() => {
    return licenses.filter((lic) => {
      const matchesSearch =
        lic.license_key.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (lic.event_title && lic.event_title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (lic.event_slug && lic.event_slug.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesUsage =
        licenseFilter === "all"
          ? true
          : licenseFilter === "used"
          ? lic.is_used
          : !lic.is_used;

      return matchesSearch && matchesUsage;
    });
  }, [licenses, searchQuery, licenseFilter]);

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
      </div>
    );
  }

  // 1. ŞİFRE GİRİŞ EKRANI
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4 text-zinc-100 selection:bg-amber-500/20">
        <div className="w-full max-w-sm rounded-3xl border border-zinc-800 bg-zinc-900/90 p-8 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Shield className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Süper Yönetici Paneli
            </h1>
            <p className="text-xs text-zinc-400">
              Platform sahibi anahtarı ile giriş yapın
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs text-center font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-3">
            <input
              type="password"
              required
              placeholder="Master Admin Şifresi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 font-bold text-xs uppercase tracking-wider hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              {authLoading ? "Doğrulanıyor..." : "Panele Giriş Yap"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. MASTER DASHBOARD
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-amber-500/30 font-sans">
      {/* Üst Bar */}
      <header className="border-b border-zinc-800 bg-zinc-900/60 backdrop-blur-md sticky top-0 z-20 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Süper Yönetici Kokpiti</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                MASTER
              </span>
            </h1>
            <p className="text-[11px] text-zinc-400">Tüm Müşteri Kullanımları, Etkinlikler ve Lisanslar</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/guide"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-amber-400" />
            <span>Teslimat Kılavuzu PDF</span>
          </Link>

          <button
            type="button"
            onClick={fetchData}
            disabled={loadingData}
            className="p-2 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Yenile"
          >
            <RefreshCw className={`h-4 w-4 ${loadingData ? "animate-spin text-amber-400" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-rose-400 hover:border-rose-900/50 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Çıkış</span>
          </button>
        </div>
      </header>

      {/* Ana Gövde */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        
        {/* KPI Özet Metrikleri (8px Grid) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 sm:p-5 rounded-3xl bg-zinc-900/70 border border-zinc-800 space-y-1">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-indigo-400" />
              <span>Toplam Etkinlik</span>
            </span>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.totalEvents ?? events.length}
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-zinc-900/70 border border-zinc-800 space-y-1">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-emerald-400" />
              <span>Toplanan Fotoğraf</span>
            </span>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.totalPhotos ?? 0}
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-zinc-900/70 border border-zinc-800 space-y-1">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <HardDrive className="h-3.5 w-3.5 text-amber-400" />
              <span>WebP Depolama</span>
            </span>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.estimatedStorageMB ?? 0} <span className="text-xs text-zinc-500 font-normal">MB</span>
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-zinc-900/70 border border-zinc-800 space-y-1">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-rose-400" />
              <span>Kullanılan Lisans</span>
            </span>
            <p className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.usedLicenses ?? 0} <span className="text-xs text-zinc-500 font-normal">/ {stats?.totalLicenses ?? licenses.length}</span>
            </p>
          </div>
        </div>

        {/* Sekmeler ve Aksiyon Barı */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
          <div className="flex items-center p-1 bg-zinc-900 rounded-2xl text-xs font-semibold border border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveTab("events")}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "events"
                  ? "bg-amber-500 text-zinc-950 font-bold shadow-md"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Müşteri Etkinlikleri ({events.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("licenses")}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "licenses"
                  ? "bg-amber-500 text-zinc-950 font-bold shadow-md"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Etsy Lisans Havuzu ({licenses.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === "licenses" && (
              <button
                type="button"
                onClick={() => setShowGenModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="h-4 w-4" />
                <span>Yeni Lisans Üret</span>
              </button>
            )}

            <div className="relative flex-1 sm:w-64">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Ara (Başlık, slug, lisans)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl bg-zinc-900 border border-zinc-800 pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        {/* 1. SEKME: MÜŞTERİ ETKİNLİKLERİ LİSTESİ */}
        {activeTab === "events" && (
          <div className="space-y-3">
            {/* Paket Filtre Hapları */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <span className="text-zinc-500 text-[11px] font-semibold pr-1 flex items-center gap-1">
                <Filter className="h-3 w-3" /> Filtre:
              </span>
              {[
                { id: "all", label: "Tümü" },
                { id: "starter", label: "Starter (5$)" },
                { id: "newyear", label: "Yılbaşı" },
                { id: "wedding", label: "Düğün" },
                { id: "corporate", label: "Kurumsal" },
                { id: "mega_bundle", label: "Mega VIP" },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setSelectedPkgFilter(pill.id)}
                  className={`px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                    selectedPkgFilter === pill.id
                      ? "bg-zinc-800 text-white font-bold border border-zinc-700"
                      : "bg-zinc-900/60 text-zinc-400 hover:text-white border border-transparent"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {filteredEvents.length === 0 ? (
              <div className="text-center py-16 rounded-3xl border border-dashed border-zinc-800 text-xs text-zinc-500">
                Aramanızla eşleşen etkinlik bulunamadı.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {filteredEvents.map((ev) => {
                  const pkg = PACKAGES[ev.package_type] || PACKAGES.wedding;
                  const isPassVisible = Boolean(revealedPasswords[ev.id]);

                  return (
                    <div
                      key={ev.id}
                      className="p-4 sm:p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 hover:border-zinc-700 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      {/* Sol: Başlık & Temel Bilgiler */}
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm sm:text-base font-bold text-white">
                            {ev.title}
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${pkg.badgeColor}`}
                          >
                            {pkg.badge}
                          </span>
                          {pkg.photoLimit !== null && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-300 border border-zinc-700">
                              Limit: {pkg.photoLimit} Foto
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono flex-wrap">
                          <span>/e/{ev.slug}</span>
                          <span>•</span>
                          <span className="text-emerald-400 font-bold">
                            {ev.total_photos || 0} Fotoğraf Yüklendi
                          </span>
                          {ev.license_key && (
                            <>
                              <span>•</span>
                              <span className="text-amber-400">Lisans: {ev.license_key}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Orta: Şifre Gösterme & Paket Değiştirme */}
                      <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-end">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs">
                          <Lock className="h-3 w-3 text-zinc-500" />
                          <span className="font-mono text-zinc-300">
                            {isPassVisible ? ev.admin_password : "••••••••"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedPasswords((prev) => ({
                                ...prev,
                                [ev.id]: !prev[ev.id],
                              }))
                            }
                            className="text-zinc-500 hover:text-zinc-300 ml-1 cursor-pointer"
                          >
                            {isPassVisible ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        {/* Aksiyon Butonları */}
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/e/${ev.slug}`}
                            target="_blank"
                            className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                            title="Misafir Sayfasını Aç"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>

                          <Link
                            href={`/admin/${ev.slug}`}
                            target="_blank"
                            className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                            title="Müşteri Yönetim Panelini Aç"
                          >
                            <Layers className="h-3.5 w-3.5" />
                          </Link>

                          {pkg.canLiveSlideshow && (
                            <Link
                              href={`/e/${ev.slug}/slideshow`}
                              target="_blank"
                              className="p-2 rounded-xl bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors"
                              title="Canlı Projeksiyon Ekranını Aç"
                            >
                              <Tv className="h-3.5 w-3.5" />
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setEditingEventSlug(ev.slug);
                              setNewPkgValue(ev.package_type);
                            }}
                            className="px-2.5 py-1.5 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] font-semibold transition-colors cursor-pointer"
                            title="Paketi Değiştir (Upgrade / Downgrade)"
                          >
                            Paket Değiştir
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteSlug(ev.slug)}
                            className="p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                            title="Etkinliği Sil"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 2. SEKME: ETSY LİSANS HAVUZU */}
        {activeTab === "licenses" && (
          <div className="space-y-4">
            {/* ETSY SİPARİŞ SİMÜLATÖRÜ & TEST KUTUSU */}
            <div className="p-5 rounded-3xl bg-zinc-900/90 border border-amber-500/30 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-amber-400 text-sm">⚡</span>
                  <span className="text-xs font-bold text-white">Etsy Sipariş & Zapier Webhook Simülatörü</span>
                </div>
                <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20 font-bold">
                  Gerçek Zamanlı Test
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Etsy mağazanız henüz bağlı olmasa bile bir alıcının sipariş verdiğini simüle edip sistemin kendi kendine lisansı oluşturup açtığını test edebilirsiniz.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={testOrderPkg}
                  onChange={(e) => setTestOrderPkg(e.target.value as PackageType)}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 cursor-pointer"
                >
                  <optgroup label="💍 Düğün & Romantik">
                    <option value="wedding_starter">Düğün — Starter (50 Foto)</option>
                    <option value="wedding_plus">Düğün — Standart (250 Foto)</option>
                    <option value="wedding_pro">Düğün — VIP (Sınırsız + Projeksiyon)</option>
                  </optgroup>
                  <optgroup label="🎄 Yılbaşı & Kutlama">
                    <option value="newyear_starter">Yılbaşı — Starter (50 Foto)</option>
                    <option value="newyear_plus">Yılbaşı — Standart (250 Foto)</option>
                    <option value="newyear_pro">Yılbaşı — VIP (Sınırsız + Projeksiyon)</option>
                  </optgroup>
                  <optgroup label="🎂 Doğum Günü & Parti">
                    <option value="party_starter">Parti — Starter (50 Foto)</option>
                    <option value="party_plus">Parti — Standart (250 Foto)</option>
                    <option value="party_pro">Parti — VIP (Sınırsız + Projeksiyon)</option>
                  </optgroup>
                  <optgroup label="🏢 Kurumsal & Zirve">
                    <option value="corporate_starter">Kurumsal — Starter (50 Foto)</option>
                    <option value="corporate_plus">Kurumsal — Standart (250 Foto)</option>
                    <option value="corporate_pro">Kurumsal — VIP (1000 Foto + Özel Tema)</option>
                  </optgroup>
                  <optgroup label="👑 VIP Mega Bundle">
                    <option value="mega_bundle">Mega Bundle VIP (Sınırsız Her Şey Dahil)</option>
                  </optgroup>
                </select>

                <input
                  type="text"
                  placeholder="İsteğe Bağlı Sipariş No (Boşsa otomatik üretir)"
                  value={testOrderId}
                  onChange={(e) => setTestOrderId(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 font-mono flex-1 min-w-[220px]"
                />

                <button
                  type="button"
                  onClick={handleSimulateEtsyOrder}
                  disabled={simulatingOrder}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-all cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {simulatingOrder ? "Simüle Ediliyor..." : "Test Siparişi Gönder (Webhook)"}
                </button>
              </div>

              {simulationResult && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Test Siparişi Başarıyla Kaydedildi! Sipariş No: <strong className="font-mono text-white">{simulationResult.key}</strong></span>
                  </div>
                  <Link
                    href={`/create`}
                    target="_blank"
                    className="px-3 py-1 rounded-xl bg-emerald-500 text-black font-bold text-[11px] hover:bg-emerald-400 transition-all flex items-center gap-1"
                  >
                    <span>/create sayfasında test et</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap text-xs pt-1">
              <div className="flex items-center gap-1.5">
                {[
                  { id: "all", label: "Tümü" },
                  { id: "unused", label: "Kullanılmayan (Satışa Hazır)" },
                  { id: "used", label: "Kullanılmış" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLicenseFilter(tab.id as "all" | "unused" | "used")}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      licenseFilter === tab.id
                        ? "bg-zinc-800 text-white font-bold border border-zinc-700"
                        : "bg-zinc-900/60 text-zinc-400 hover:text-white border border-transparent"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const unusedKeys = licenses
                    .filter((l) => !l.is_used)
                    .map((l) => l.license_key)
                    .join("\n");
                  copyToClipboard(unusedKeys);
                  alert(`${licenses.filter((l) => !l.is_used).length} adet boş lisans panoya kopyalandı!`);
                }}
                className="text-xs font-semibold text-amber-400 hover:underline cursor-pointer"
              >
                Boş Lisansları Toplu Kopyala (Etsy İçin)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filteredLicenses.map((lic) => {
                const pkg = PACKAGES[lic.package_type] || PACKAGES.wedding;
                const isCopied = copiedKey === lic.license_key;

                return (
                  <div
                    key={lic.id}
                    className={`p-4 rounded-3xl bg-zinc-900/70 border transition-all space-y-3 ${
                      lic.is_used ? "border-zinc-800 opacity-70" : "border-zinc-700/80 hover:border-amber-500/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${pkg.badgeColor}`}>
                        {pkg.badge}
                      </span>

                      {lic.is_used ? (
                        <span className="text-[10px] font-bold text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-full">
                          Kullanıldı
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                          Aktif (Boşta)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between bg-zinc-950 px-3 py-2 rounded-2xl border border-zinc-800">
                      <span className="font-mono text-xs font-bold text-white tracking-wider">
                        {lic.license_key}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(lic.license_key)}
                        className="text-zinc-400 hover:text-white p-1 cursor-pointer"
                        title="Kopyala"
                      >
                        {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>

                    {lic.is_used ? (
                      <p className="text-[11px] text-zinc-400 truncate">
                        Kullanan: <span className="text-zinc-200 font-semibold">{lic.event_title || lic.event_slug}</span>
                      </p>
                    ) : (
                      <div className="pt-1">
                        <Link
                          href={`/guide?key=${encodeURIComponent(lic.license_key)}&pkg=${lic.package_type}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 hover:underline"
                        >
                          <FileText className="h-3 w-3" />
                          <span>Bu Lisans İçin Müşteri PDF&apos;ini Aç</span>
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* LİSANS ÜRETME MODALI */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-zinc-900 border border-zinc-800 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-amber-400" />
              <span>Yeni Etsy Lisans Anahtarları Üret</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Paket Türü
                </label>
                <select
                  value={genPackage}
                  onChange={(e) => setGenPackage(e.target.value as PackageType)}
                  className="w-full rounded-2xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <optgroup label="💍 Düğün & Romantik">
                    <option value="wedding_starter">Düğün — Starter (50 Foto)</option>
                    <option value="wedding_plus">Düğün — Standart (250 Foto)</option>
                    <option value="wedding_pro">Düğün — VIP (Sınırsız + Projeksiyon)</option>
                  </optgroup>
                  <optgroup label="🎄 Yılbaşı & Kutlama">
                    <option value="newyear_starter">Yılbaşı — Starter (50 Foto)</option>
                    <option value="newyear_plus">Yılbaşı — Standart (250 Foto)</option>
                    <option value="newyear_pro">Yılbaşı — VIP (Sınırsız + Projeksiyon)</option>
                  </optgroup>
                  <optgroup label="🎂 Doğum Günü & Parti">
                    <option value="party_starter">Parti — Starter (50 Foto)</option>
                    <option value="party_plus">Parti — Standart (250 Foto)</option>
                    <option value="party_pro">Parti — VIP (Sınırsız + Projeksiyon)</option>
                  </optgroup>
                  <optgroup label="🏢 Kurumsal & Zirve">
                    <option value="corporate_starter">Kurumsal — Starter (50 Foto)</option>
                    <option value="corporate_plus">Kurumsal — Standart (250 Foto)</option>
                    <option value="corporate_pro">Kurumsal — VIP (1000 Foto + Özel Tema)</option>
                  </optgroup>
                  <optgroup label="👑 VIP Mega Bundle">
                    <option value="mega_bundle">Mega Bundle VIP (Sınırsız Her Şey Dahil)</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Üretilecek Lisans Adedi
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={genCount}
                  onChange={(e) => setGenCount(parseInt(e.target.value, 10) || 1)}
                  className="w-full rounded-2xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowGenModal(false)}
                className="flex-1 py-2.5 rounded-2xl border border-zinc-700 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleGenerateLicenses}
                disabled={generating}
                className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {generating ? "Üretiliyor..." : "Üret"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAKET DÜZENLEME MODALI */}
      {editingEventSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-zinc-900 border border-zinc-800 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Etkinlik Paketini Güncelle</h3>
            <p className="text-xs text-zinc-400">
              Etkinliğin fotoğraf limitini ve projeksiyon yetkilerini anında değiştirin.
            </p>

            <select
              value={newPkgValue}
              onChange={(e) => setNewPkgValue(e.target.value as PackageType)}
              className="w-full rounded-2xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <optgroup label="💍 Düğün & Romantik">
                <option value="wedding_starter">Düğün — Starter (50 Foto)</option>
                <option value="wedding_plus">Düğün — Standart (250 Foto)</option>
                <option value="wedding_pro">Düğün — VIP (Sınırsız + Projeksiyon)</option>
              </optgroup>
              <optgroup label="🎄 Yılbaşı & Kutlama">
                <option value="newyear_starter">Yılbaşı — Starter (50 Foto)</option>
                <option value="newyear_plus">Yılbaşı — Standart (250 Foto)</option>
                <option value="newyear_pro">Yılbaşı — VIP (Sınırsız + Projeksiyon)</option>
              </optgroup>
              <optgroup label="🎂 Doğum Günü & Parti">
                <option value="party_starter">Parti — Starter (50 Foto)</option>
                <option value="party_plus">Parti — Standart (250 Foto)</option>
                <option value="party_pro">Parti — VIP (Sınırsız + Projeksiyon)</option>
              </optgroup>
              <optgroup label="🏢 Kurumsal & Zirve">
                <option value="corporate_starter">Kurumsal — Starter (50 Foto)</option>
                <option value="corporate_plus">Kurumsal — Standart (250 Foto)</option>
                <option value="corporate_pro">Kurumsal — VIP (1000 Foto + Özel Tema)</option>
              </optgroup>
              <optgroup label="👑 VIP Mega Bundle">
                <option value="mega_bundle">Mega Bundle VIP (Sınırsız Her Şey Dahil)</option>
              </optgroup>
            </select>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingEventSlug(null)}
                className="flex-1 py-2.5 rounded-2xl border border-zinc-700 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => handleUpdatePackage(editingEventSlug)}
                disabled={updatingPkg}
                className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {updatingPkg ? "Kaydediliyor..." : "Kaydet"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SİLME ONAY MODALI */}
      {deleteSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-3xl bg-zinc-900 border border-zinc-800 p-6 space-y-3 text-center shadow-2xl">
            <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Etkinliği Sil?</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Bu etkinlik ve ona bağlı tüm fotoğraflar depolamadan kalıcı olarak silinecektir.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteSlug(null)}
                className="flex-1 py-2 rounded-xl border border-zinc-700 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleDeleteEvent}
                disabled={deleting}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Siliniyor..." : "Evet, Sil"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
