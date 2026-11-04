# 📸 Event Live Photo & Wedding Gallery SaaS (Etsy Digital Product)

Modern, minimalist ve yüksek performanslı **Canlı Etkinlik ve Düğün Fotoğraf Toplama** SaaS uygulaması. Next.js 16 (App Router), TypeScript, Tailwind CSS, Çift Veritabanı Desteği (SQLite + Supabase) ve Etsy Lisans Doğrulama & Paket Mimarisi ile geliştirilmiştir.

---

## 🚀 Özellikler & Mimari

- ⚡ **Next.js 16 (App Router) & React 19:** Turbopack ve Serverless mimarisi ile ultra hızlı.
- 🎨 **Minimalist & Lüks Tasarım Sistemi:** Saf beyaz arayüz (`#ffffff`), 8px grid kuralları, camlaştırma (glassmorphism) ve sıfır AI/Bootstrap hissi.
- 🔤 **Tüm Google Fonts Desteği:** 40+ küratörlü Google fontu + Google Fonts kütüphanesindeki herhangi bir font adını yazarak anında dinamik yükleme (`<link>` enjektörü).
- 🖼️ **14 Hazır Etkinlik Şablonu:** Düğün (Klasik & Midnight Gold), Nişan & Söz, Kına Gecesi, Yılbaşı, Doğum Günü, Gala & Gece Kulübü, Mezuniyet Balosu.
- 🌫️ **Hassas Arka Plan Blur Kontrolü:** 0px – 20px arası gerçek zamanlı CSS backdrop blur ayarı.
- 🎨 **3 Seviyeli Renk Sistemi:** Birincil (Aksiyon butonları), İkincil (Tarih rozetleri), Üçüncül (Misafir not kutusu).
- 📺 **Canlı Projeksiyon & Slayt Modu (`/e/[slug]/slideshow`):** Düğün ve gala salonlarında dev ekranlara yansıtmak için otomatik akış, klavye kontrolleri ve köşede dinamik misafir yükleme QR kodu.
- 📦 **Toplu ZIP İndirme:** Admin panelinden tek tıkla `archiver` kütüphanesi ile akışkan (streaming) ZIP indirme.
- 📱 **QR Kod Masakartı Üretimi:** PNG olarak indirme ve tek tıkla baskıya hazır masa standı çıktısı (`window.print()`).
- 🔐 **Çift Motorlu Veritabanı:** 
  - Yerel Geliştirme: `better-sqlite3` (WAL modu, sıfır ağ gecikmesi).
  - Canlı Ortam: `Supabase` (PostgreSQL + RLS + Supabase Storage).

---

## 🎟️ Etsy Lisans & Kademeli Paket (Tier) Mimarisi

| Paket | Kod Örneği | Etsy Fiyatı | Fotoğraf Limiti | Canlı Projeksiyon | Özel BG | Karantina/Moderasyon |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Başlangıç & Parti** | `START-2026-TEST` | $5 - $7 | 50 Fotoğraf | ❌ Kilitli | ❌ Kilitli | ✅ Aktif (Ön Onay) |
| **Yılbaşı Paketi** | `NY-2026-TEST` | $10 - $14 | 200 Fotoğraf | ❌ Kilitli | ❌ Kilitli | ✅ Aktif (Ön Onay) |
| **Düğün Paketi** | `WED-2026-TEST` | $19 - $29 | Sınırsız | ✅ Aktif | ❌ Kilitli | ✅ Aktif (Ön Onay) |
| **Kurumsal Paket** | `CORP-2026-TEST` | $39 - $49 | 1000 Fotoğraf | ✅ Aktif | ✅ Aktif | ✅ Aktif (Ön Onay) |
| **Mega Bundle VIP** | `MEGA-2026-TEST` | $49 - $69 | Sınırsız | ✅ Aktif | ✅ Aktif | ✅ Aktif (Tüm Yetkiler) |

---

## ⚡ Sıfır Maliyet & Performans Mimarisi

- 🚀 **Client-Side WebP Sıkıştırma (`imageOptimizer.ts`):** 15MB 4K/RAW fotoğraflar cihaz işlemcisinde ~150-350 KB WebP formatına indirgenerek ağa verilir. Yükleme süresi %90 kısalır; bant genişliği ve depolama faturası %95 azalır.
- 🛡️ **Kötü Resimleri Engelleme & Moderasyon Karantinası:**
  - **İstemci Tarafı Sezgisel Analiz:** Cilt tonu yoğunluğu yüksek (>%42) şüpheli NSFW içerikler otomatik olarak karantina bayrağıyla işaretlenir.
  - **Ön Onay (Karantina) Modu:** Admin panelinden tek tıkla açılır. Açıkken fotoğraflar organizatör onaylamadan ne canlı misafir panosuna ne de dev projeksiyon ekranına düşer.
  - **Yönetici Paneli Filtreleme:** Tek tıkla "Onayla", "Kaldır", "Sil" ve "Tümünü Onayla" aksiyonları.
- 📉 **Bağlantı ve Polling Tasarrufu:** Sayfalar arka plana geçtiğinde (`document.hidden`) polling durdurulur; sunucu gereksiz isteklerden korunur.

Her lisans tek kullanımlıktır ve etkinlik oluşturulduğunda atomik olarak `is_used = true` olarak işaretlenir.

---

## 🛠️ Kurulum & Çalıştırma

### 1. Bağımlılıkları Yükleyin:
```bash
npm install
```

### 2. Ortam Değişkenleri:
`.env.example` dosyasını `.env.local` olarak kopyalayın:
```bash
cp .env.example .env.local
```

### 3. Geliştirme Sunucusunu Başlatın:
```bash
npm run dev
```
Uygulama `http://localhost:3000` üzerinde açılacaktır.

---

## 📂 Sayfa Rotaları

- `/`: Minimalist Saf Beyaz Karşılama ve Tanıtım Sayfası.
- `/create`: Etsy Lisans Doğrulama & Etkinlik Kurulum Ekranı.
- `/e/[slug]`: Konukların QR okutup geldiği mobil uyumlu fotoğraf/video yükleme sayfası ve canlı akış galerisi.
- `/e/[slug]/slideshow`: Düğün ve kutlamalar için dev ekran canlı projeksiyon / slayt gösterisi.
- `/admin/[slug]`: Şifre korumalı Tasarım Özelleştirme, Canlı Projeksiyon, QR Kod ve ZIP İndirme Yönetim Paneli.
