import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { EventItem, PhotoItem, ThemeSettings, LicenseItem, PackageType } from "@/types";

const globalForDb = globalThis as unknown as {
  __sqliteDbInstance?: Database.Database;
};

// 72 Saatlik Otomatik Temizlik İç Motoru (KVKK / Disk Alanı Koruması)
function internalCleanupExpiredPhotos(db: Database.Database, hours = 72): { deletedCount: number; freedFiles: number } {
  try {
    const stmtFind = db.prepare(`
      SELECT id, event_id, image_url FROM photos 
      WHERE created_at <= datetime('now', '-' || ? || ' hours')
    `);
    const expiredPhotos = stmtFind.all(hours) as { id: string; event_id: string; image_url: string }[];

    let freedFiles = 0;
    for (const photo of expiredPhotos) {
      if (photo.image_url && photo.image_url.startsWith("/uploads/")) {
        const localPath = path.join(process.cwd(), "public", photo.image_url);
        if (fs.existsSync(localPath)) {
          try {
            fs.unlinkSync(localPath);
            freedFiles++;
          } catch (e) {
            console.warn("Otomatik imha dosya silinemedi:", e);
          }
        }
      }
    }

    if (expiredPhotos.length > 0) {
      const stmtDelete = db.prepare(`
        DELETE FROM photos 
        WHERE created_at <= datetime('now', '-' || ? || ' hours')
      `);
      const res = stmtDelete.run(hours);
      return { deletedCount: res.changes, freedFiles };
    }
  } catch (err) {
    console.warn("Internal cleanup error:", err);
  }
  return { deletedCount: 0, freedFiles: 0 };
}

export function getDatabase(): Database.Database {
  if (globalForDb.__sqliteDbInstance) {
    return globalForDb.__sqliteDbInstance;
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "database.sqlite");
  const walPath = path.join(dataDir, "database.sqlite-wal");

  // Eğer 0 baytlık bozuk WAL dosyası kalmışsa (SQLITE_IOERR_SHORT_READ hatasını önlemek için) temizle
  if (fs.existsSync(walPath)) {
    try {
      const stat = fs.statSync(walPath);
      if (stat.size === 0) {
        fs.unlinkSync(walPath);
      }
    } catch {
      // ignore
    }
  }

  const db = new Database(dbPath, {
    timeout: 10000, // Kilitlenme durumlarında disk I/O hatası yerine 10s bekle
  });

  // WAL modu ve APFS uyumlu performans pragma'ları
  db.pragma("journal_mode = WAL");
  db.pragma("synchronous = NORMAL");
  db.pragma("busy_timeout = 10000");

  // Tabloları oluştur
  db.exec(`
    CREATE TABLE IF NOT EXISTS licenses (
      id TEXT PRIMARY KEY,
      license_key TEXT UNIQUE NOT NULL,
      package_type TEXT NOT NULL,
      is_used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      used_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_licenses_key ON licenses(license_key);

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      admin_password TEXT NOT NULL,
      license_id TEXT REFERENCES licenses(id),
      package_type TEXT NOT NULL DEFAULT 'mega_bundle',
      theme_settings TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_events_slug ON events(slug);

    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      uploader_name TEXT,
      caption TEXT,
      is_approved INTEGER NOT NULL DEFAULT 1,
      is_flagged INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_photos_event_id ON photos(event_id, created_at DESC);
  `);

  // Kolon kontrolü (Eski SQLite veritabanlarında events, photos ve licenses tablolarına eksik kolonları ekleme)
  try {
    const eventTableInfo = db.prepare("PRAGMA table_info(events)").all() as { name: string }[];
    const eventColumnNames = eventTableInfo.map((c) => c.name);
    if (!eventColumnNames.includes("license_id")) {
      db.exec("ALTER TABLE events ADD COLUMN license_id TEXT;");
    }
    if (!eventColumnNames.includes("package_type")) {
      db.exec("ALTER TABLE events ADD COLUMN package_type TEXT NOT NULL DEFAULT 'wedding';");
    }

    const photoTableInfo = db.prepare("PRAGMA table_info(photos)").all() as { name: string }[];
    const photoColumnNames = photoTableInfo.map((c) => c.name);
    if (!photoColumnNames.includes("is_approved")) {
      db.exec("ALTER TABLE photos ADD COLUMN is_approved INTEGER NOT NULL DEFAULT 1;");
    }
    if (!photoColumnNames.includes("is_flagged")) {
      db.exec("ALTER TABLE photos ADD COLUMN is_flagged INTEGER NOT NULL DEFAULT 0;");
    }

    const licenseTableInfo = db.prepare("PRAGMA table_info(licenses)").all() as { name: string }[];
    const licenseColumnNames = licenseTableInfo.map((c) => c.name);
    if (!licenseColumnNames.includes("buyer_name")) {
      db.exec("ALTER TABLE licenses ADD COLUMN buyer_name TEXT;");
    }
    if (!licenseColumnNames.includes("order_id")) {
      db.exec("ALTER TABLE licenses ADD COLUMN order_id TEXT;");
    }
    if (!licenseColumnNames.includes("custom_details")) {
      db.exec("ALTER TABLE licenses ADD COLUMN custom_details TEXT;");
    }
  } catch (e) {
    console.warn("Migration warning:", e);
  }

  // Varsayılan Test Lisans Anahtarlarını Tohumla (Seed)
  const seedLicenses: { key: string; pkg: PackageType }[] = [
    { key: "START-2026-TEST", pkg: "starter" },
    { key: "PARTY-2026-TEST", pkg: "starter" },
    { key: "NY-2026-TEST", pkg: "newyear" },
    { key: "WED-2026-TEST", pkg: "wedding" },
    { key: "MEGA-2026-TEST", pkg: "mega_bundle" },
    // Birkaç ekstra hazır lisans
    { key: "WET-2026-DEMO", pkg: "wedding" },
    { key: "MEGA-2026-VIP", pkg: "mega_bundle" },
  ];

  const checkStmt = db.prepare("SELECT id FROM licenses WHERE license_key = ?");
  const insertStmt = db.prepare(`
    INSERT INTO licenses (id, license_key, package_type, is_used, created_at)
    VALUES (?, ?, ?, 0, ?)
  `);

  const now = new Date().toISOString();
  for (const item of seedLicenses) {
    const existing = checkStmt.get(item.key);
    if (!existing) {
      insertStmt.run(crypto.randomUUID(), item.key, item.pkg, now);
    }
  }

  // 72 Saatlik Otomatik Temizlik Motoru (KVKK / Disk Alanı Koruması)
  try {
    internalCleanupExpiredPhotos(db, 72);
  } catch (cleanErr) {
    console.warn("Otomatik 72 saat temizleme uyarısı:", cleanErr);
  }

  globalForDb.__sqliteDbInstance = db;
  return db;
}

// ==========================================
// LİSANS YÖNETİMİ
// ==========================================

export function getLicenseByKeySqlite(licenseKey: string): LicenseItem | null {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT id, license_key, package_type, is_used, created_at, used_at
    FROM licenses
    WHERE UPPER(license_key) = UPPER(?)
  `);

  const row = stmt.get(licenseKey.trim()) as
    | {
        id: string;
        license_key: string;
        package_type: string;
        is_used: number;
        created_at: string;
        used_at: string | null;
      }
    | undefined;

  if (!row) return null;

  return {
    id: row.id,
    license_key: row.license_key,
    package_type: row.package_type as PackageType,
    is_used: Boolean(row.is_used),
    created_at: row.created_at,
    used_at: row.used_at,
  };
}

export function createLicenseSqlite(licenseKey: string, packageType: PackageType): LicenseItem {
  const db = getDatabase();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO licenses (id, license_key, package_type, is_used, created_at)
    VALUES (?, ?, ?, 0, ?)
  `);

  stmt.run(id, licenseKey.trim().toUpperCase(), packageType, createdAt);

  return {
    id,
    license_key: licenseKey.trim().toUpperCase(),
    package_type: packageType,
    is_used: false,
    created_at: createdAt,
  };
}

export function markLicenseUsedSqlite(licenseId: string): boolean {
  const db = getDatabase();
  const usedAt = new Date().toISOString();
  const stmt = db.prepare(`
    UPDATE licenses
    SET is_used = 1, used_at = ?
    WHERE id = ? AND is_used = 0
  `);

  const res = stmt.run(usedAt, licenseId);
  return res.changes > 0;
}

// ==========================================
// ETKİNLİK YÖNETİMİ
// ==========================================

export function createEventSqlite(input: {
  title: string;
  slug: string;
  admin_password: string;
  theme_settings: ThemeSettings;
  license_id?: string;
  package_type?: PackageType;
}): EventItem {
  const db = getDatabase();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const themeJson = JSON.stringify(input.theme_settings);
  const pkgType: PackageType = input.package_type || "wedding";

  // Atomik işlem: Eğer lisans ID verilmişse lisansı used olarak işaretle ve eventi kaydet
  const transaction = db.transaction(() => {
    if (input.license_id) {
      db.prepare(`
        UPDATE licenses
        SET is_used = 1, used_at = ?
        WHERE id = ?
      `).run(createdAt, input.license_id);
    }

    const stmt = db.prepare(`
      INSERT INTO events (id, title, slug, admin_password, license_id, package_type, theme_settings, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.title,
      input.slug,
      input.admin_password,
      input.license_id || null,
      pkgType,
      themeJson,
      createdAt
    );
  });

  transaction();

  return {
    id,
    title: input.title,
    slug: input.slug,
    admin_password: input.admin_password,
    license_id: input.license_id,
    package_type: pkgType,
    theme_settings: input.theme_settings,
    created_at: createdAt,
  };
}

export function getEventBySlugSqlite(slug: string): EventItem | null {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT id, title, slug, admin_password, license_id, package_type, theme_settings, created_at
    FROM events
    WHERE slug = ?
  `);

  const row = stmt.get(slug) as
    | {
        id: string;
        title: string;
        slug: string;
        admin_password: string;
        license_id: string | null;
        package_type: string | null;
        theme_settings: string;
        created_at: string;
      }
    | undefined;

  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    admin_password: row.admin_password,
    license_id: row.license_id || undefined,
    package_type: (row.package_type as PackageType) || "wedding",
    theme_settings: JSON.parse(row.theme_settings),
    created_at: row.created_at,
  };
}

export function updateEventSqlite(
  slug: string,
  updates: { title?: string; theme_settings?: ThemeSettings }
): EventItem | null {
  const db = getDatabase();
  const existing = getEventBySlugSqlite(slug);
  if (!existing) return null;

  const newTitle = updates.title || existing.title;
  const newTheme = updates.theme_settings || existing.theme_settings;
  const themeJson = JSON.stringify(newTheme);

  const stmt = db.prepare(`
    UPDATE events
    SET title = ?, theme_settings = ?
    WHERE slug = ?
  `);

  stmt.run(newTitle, themeJson, slug);

  return {
    ...existing,
    title: newTitle,
    theme_settings: newTheme,
  };
}

// ==========================================
// FOTOĞRAF YÖNETİMİ
// ==========================================

export function getPhotosByEventIdSqlite(eventId: string, includeUnapproved = false): PhotoItem[] {
  const db = getDatabase();
  const query = includeUnapproved
    ? `SELECT id, event_id, image_url, uploader_name, caption, is_approved, is_flagged, created_at
       FROM photos
       WHERE event_id = ?
       ORDER BY created_at DESC`
    : `SELECT id, event_id, image_url, uploader_name, caption, is_approved, is_flagged, created_at
       FROM photos
       WHERE event_id = ? AND is_approved = 1
       ORDER BY created_at DESC`;

  const stmt = db.prepare(query);
  const rows = stmt.all(eventId) as {
    id: string;
    event_id: string;
    image_url: string;
    uploader_name: string | null;
    caption: string | null;
    is_approved: number;
    is_flagged: number;
    created_at: string;
  }[];

  return rows.map((r) => ({
    id: r.id,
    event_id: r.event_id,
    image_url: r.image_url,
    uploader_name: r.uploader_name,
    caption: r.caption,
    is_approved: Boolean(r.is_approved),
    is_flagged: Boolean(r.is_flagged),
    created_at: r.created_at,
  }));
}

export function getPhotosCountSqlite(eventId: string, onlyApproved = false): number {
  const db = getDatabase();
  const query = onlyApproved
    ? `SELECT COUNT(*) as count FROM photos WHERE event_id = ? AND is_approved = 1`
    : `SELECT COUNT(*) as count FROM photos WHERE event_id = ?`;

  const stmt = db.prepare(query);
  const res = stmt.get(eventId) as { count: number };
  return res?.count || 0;
}

export function createPhotoSqlite(input: {
  event_id: string;
  image_url: string;
  uploader_name?: string | null;
  caption?: string | null;
  is_approved?: boolean;
  is_flagged?: boolean;
}): PhotoItem {
  const db = getDatabase();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const isApproved = input.is_approved !== false ? 1 : 0;
  const isFlagged = input.is_flagged ? 1 : 0;

  const stmt = db.prepare(`
    INSERT INTO photos (id, event_id, image_url, uploader_name, caption, is_approved, is_flagged, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    input.event_id,
    input.image_url,
    input.uploader_name || null,
    input.caption || null,
    isApproved,
    isFlagged,
    createdAt
  );

  return {
    id,
    event_id: input.event_id,
    image_url: input.image_url,
    uploader_name: input.uploader_name || null,
    caption: input.caption || null,
    is_approved: Boolean(isApproved),
    is_flagged: Boolean(isFlagged),
    created_at: createdAt,
  };
}

export function updatePhotoStatusSqlite(photoId: string, eventId: string, isApproved: boolean): boolean {
  const db = getDatabase();
  const stmt = db.prepare(`
    UPDATE photos
    SET is_approved = ?
    WHERE id = ? AND event_id = ?
  `);
  const res = stmt.run(isApproved ? 1 : 0, photoId, eventId);
  return res.changes > 0;
}

export function approveAllPhotosSqlite(eventId: string): number {
  const db = getDatabase();
  const stmt = db.prepare(`
    UPDATE photos
    SET is_approved = 1
    WHERE event_id = ? AND is_approved = 0
  `);
  const res = stmt.run(eventId);
  return res.changes;
}

export function deletePhotoSqlite(photoId: string, eventId: string): boolean {
  const db = getDatabase();

  const stmtFind = db.prepare(`
    SELECT image_url FROM photos WHERE id = ? AND event_id = ?
  `);
  const photo = stmtFind.get(photoId, eventId) as { image_url: string } | undefined;

  if (!photo) return false;

  // Eğer yerel dosya ise public/uploads'dan sil
  if (photo.image_url.startsWith("/uploads/")) {
    const localPath = path.join(process.cwd(), "public", photo.image_url);
    if (fs.existsSync(localPath)) {
      try {
        fs.unlinkSync(localPath);
      } catch (e) {
        console.warn("Dosya silinemedi:", e);
      }
    }
  }

  const stmtDelete = db.prepare(`
    DELETE FROM photos WHERE id = ? AND event_id = ?
  `);
  const res = stmtDelete.run(photoId, eventId);
  return res.changes > 0;
}

/**
 * 72 Saatlik Otomatik Veri İmhassı (KVKK / GDPR Koruma Motoru)
 * Tüm paketler için geçerlidir: 72 saatten eski fotoğrafları ve diskteki dosyalarını kalıcı olarak siler.
 */
export function cleanupExpiredPhotosSqlite(hours = 72): { deletedCount: number; freedFiles: number } {
  return internalCleanupExpiredPhotos(getDatabase(), hours);
}

// ==========================================
// MASTER ADMIN (SÜPER YÖNETİCİ) İŞLEMLERİ
// ==========================================

export interface MasterEventItem extends EventItem {
  license_key?: string;
  total_photos: number;
}

export interface MasterLicenseItem extends LicenseItem {
  event_slug?: string;
  event_title?: string;
}

export function getAllEventsMasterSqlite(): MasterEventItem[] {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT 
      e.id, e.title, e.slug, e.admin_password, e.license_id, e.package_type, e.theme_settings, e.created_at,
      l.license_key,
      (SELECT COUNT(*) FROM photos p WHERE p.event_id = e.id) as total_photos
    FROM events e
    LEFT JOIN licenses l ON e.license_id = l.id
    ORDER BY e.created_at DESC
  `);

  const rows = stmt.all() as {
    id: string;
    title: string;
    slug: string;
    admin_password: string;
    license_id: string | null;
    package_type: string;
    theme_settings: string;
    created_at: string;
    license_key: string | null;
    total_photos: number;
  }[];

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    admin_password: r.admin_password,
    license_id: r.license_id || undefined,
    package_type: (r.package_type as PackageType) || "wedding",
    theme_settings: JSON.parse(r.theme_settings),
    created_at: r.created_at,
    license_key: r.license_key || undefined,
    total_photos: r.total_photos,
    photos_count: r.total_photos,
  }));
}

export function getAllLicensesMasterSqlite(): MasterLicenseItem[] {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT 
      l.id, l.license_key, l.package_type, l.is_used, l.created_at, l.used_at,
      e.slug as event_slug, e.title as event_title
    FROM licenses l
    LEFT JOIN events e ON l.id = e.license_id
    ORDER BY l.created_at DESC
  `);

  const rows = stmt.all() as {
    id: string;
    license_key: string;
    package_type: string;
    is_used: number;
    created_at: string;
    used_at: string | null;
    event_slug: string | null;
    event_title: string | null;
  }[];

  return rows.map((r) => ({
    id: r.id,
    license_key: r.license_key,
    package_type: r.package_type as PackageType,
    is_used: Boolean(r.is_used),
    created_at: r.created_at,
    used_at: r.used_at,
    event_slug: r.event_slug || undefined,
    event_title: r.event_title || undefined,
  }));
}

export function deleteEventMasterSqlite(slug: string): boolean {
  const db = getDatabase();
  const event = getEventBySlugSqlite(slug);
  if (!event) return false;

  // Event'e ait yerel fotoğrafları dosya sisteminden temizle
  const photos = getPhotosByEventIdSqlite(event.id, true);
  for (const p of photos) {
    if (p.image_url.startsWith("/uploads/")) {
      const localPath = path.join(process.cwd(), "public", p.image_url);
      if (fs.existsSync(localPath)) {
        try {
          fs.unlinkSync(localPath);
        } catch (e) {
          console.warn("Dosya silinemedi:", e);
        }
      }
    }
  }

  // Event klasörü varsa sil
  const eventUploadDir = path.join(process.cwd(), "public", "uploads", event.id);
  if (fs.existsSync(eventUploadDir)) {
    try {
      fs.rmSync(eventUploadDir, { recursive: true, force: true });
    } catch (e) {
      console.warn("Event dizini silinemedi:", e);
    }
  }

  // Event silindiğinde CASCADE ile veritabanındaki fotoğraflar da uçar
  const stmt = db.prepare("DELETE FROM events WHERE id = ?");
  const res = stmt.run(event.id);
  return res.changes > 0;
}

export function updateEventPackageMasterSqlite(slug: string, newPackage: PackageType): boolean {
  const db = getDatabase();
  const stmt = db.prepare("UPDATE events SET package_type = ? WHERE slug = ?");
  const res = stmt.run(newPackage, slug);
  return res.changes > 0;
}

export function generateBulkLicensesSqlite(packageType: PackageType, count: number): LicenseItem[] {
  const db = getDatabase();
  const generated: LicenseItem[] = [];
  const now = new Date().toISOString();

  const prefixMap: Record<string, string> = {
    starter: "START",
    newyear: "NY",
    wedding: "WED",
    corporate: "CORP",
    mega_bundle: "MEGA",
    wedding_starter: "WED-START",
    wedding_plus: "WED-PLUS",
    wedding_pro: "WED-PRO",
    newyear_starter: "NY-START",
    newyear_plus: "NY-PLUS",
    newyear_pro: "NY-PRO",
    party_starter: "PARTY-START",
    party_plus: "PARTY-PLUS",
    party_pro: "PARTY-PRO",
    corporate_starter: "CORP-START",
    corporate_plus: "CORP-PLUS",
    corporate_pro: "CORP-PRO",
  };

  const prefix = prefixMap[packageType] || "KEY";
  const insertStmt = db.prepare(`
    INSERT INTO licenses (id, license_key, package_type, is_used, created_at)
    VALUES (?, ?, ?, 0, ?)
  `);

  const transaction = db.transaction(() => {
    for (let i = 0; i < count; i++) {
      const id = crypto.randomUUID();
      // Örn: WED-7X9K-2026
      const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();
      const licenseKey = `${prefix}-${randomCode}-2026`;

      insertStmt.run(id, licenseKey, packageType, now);
      generated.push({
        id,
        license_key: licenseKey,
        package_type: packageType,
        is_used: false,
        created_at: now,
      });
    }
  });

  transaction();
  return generated;
}

export function getMasterStatsSqlite() {
  const db = getDatabase();
  const totalEvents = (db.prepare("SELECT COUNT(*) as count FROM events").get() as { count: number }).count;
  const totalPhotos = (db.prepare("SELECT COUNT(*) as count FROM photos").get() as { count: number }).count;
  const totalLicenses = (db.prepare("SELECT COUNT(*) as count FROM licenses").get() as { count: number }).count;
  const usedLicenses = (db.prepare("SELECT COUNT(*) as count FROM licenses WHERE is_used = 1").get() as { count: number }).count;

  // WebP ortalama boyutu ~250 KB
  const estimatedStorageMB = Math.round((totalPhotos * 0.25) * 10) / 10;

  return {
    totalEvents,
    totalPhotos,
    totalLicenses,
    usedLicenses,
    estimatedStorageMB,
  };
}

export function reportPhotoSqlite(photoId: string, eventId: string): void {
  const db = getDatabase();
  const stmt = db.prepare(`
    UPDATE photos 
    SET is_approved = 0, is_flagged = 1 
    WHERE id = ? AND event_id = ?
  `);
  stmt.run(photoId, eventId);
}

export function upsertLicenseFromEtsySqlite(
  orderId: string,
  packageType: PackageType
): { id?: string; license_key: string; is_used: boolean; is_existing: boolean } {
  const db = getDatabase();
  const checkStmt = db.prepare(
    "SELECT id, license_key, is_used FROM licenses WHERE UPPER(license_key) = UPPER(?)"
  );
  const existing = checkStmt.get(orderId) as
    | { id: string; license_key: string; is_used: number }
    | undefined;

  if (existing) {
    return {
      id: existing.id,
      license_key: existing.license_key,
      is_used: Boolean(existing.is_used),
      is_existing: true,
    };
  }

  const newId = crypto.randomUUID();
  const now = new Date().toISOString();
  const insertStmt = db.prepare(`
    INSERT INTO licenses (id, license_key, package_type, is_used, created_at)
    VALUES (?, ?, ?, 0, ?)
  `);
  insertStmt.run(newId, orderId, packageType, now);

  return {
    id: newId,
    license_key: orderId,
    is_used: false,
    is_existing: false,
  };
}

export interface OrderLookupResult {
  license_key: string;
  package_type: PackageType;
  buyer_name: string;
  is_used: boolean;
  custom_details?: {
    eventName?: string;
    eventDate?: string;
    welcomeNote?: string;
  };
}

export function lookupLicenseByOrderSqlite(
  orderId: string,
  buyerName?: string
): OrderLookupResult | null {
  const db = getDatabase();
  const cleanOrder = orderId.trim();
  const cleanName = (buyerName || "").trim();

  // 1. Önce sipariş numarası (order_id veya license_key) üzerinden ara
  const stmt = db.prepare(`
    SELECT id, license_key, package_type, is_used, buyer_name, order_id, custom_details
    FROM licenses
    WHERE UPPER(order_id) = UPPER(?) 
       OR UPPER(license_key) = UPPER(?)
    LIMIT 1
  `);

  const row = stmt.get(cleanOrder, cleanOrder) as
    | {
        id: string;
        license_key: string;
        package_type: string;
        is_used: number;
        buyer_name: string | null;
        order_id: string | null;
        custom_details: string | null;
      }
    | undefined;

  if (row) {
    // İsim sonradan geldiyse ve veritabanında henüz yoksa güncelle
    if (cleanName && !row.buyer_name) {
      db.prepare("UPDATE licenses SET buyer_name = ? WHERE id = ?").run(cleanName, row.id);
    }

    let parsedCustom: OrderLookupResult["custom_details"] = undefined;
    if (row.custom_details) {
      try {
        parsedCustom = JSON.parse(row.custom_details);
      } catch {
        // ignore
      }
    }

    return {
      license_key: row.license_key,
      package_type: (row.package_type as PackageType) || "wedding",
      buyer_name: row.buyer_name || cleanName,
      is_used: Boolean(row.is_used),
      custom_details: parsedCustom,
    };
  }

  // 2. Eğer henüz sipariş kaydedilmediyse ama geçerli bir Etsy sipariş formatı ve isim girildiyse:
  // Müşteriyi mağdur etmemek için otomatik olarak yeni bir lisans üret ve bu siparişe bağla
  if (cleanOrder.length >= 4 && cleanName.length >= 2) {
    const newId = crypto.randomUUID();
    const licenseKey = `WED-${crypto.randomBytes(3).toString("hex").toUpperCase()}-2026`;
    const now = new Date().toISOString();
    const defaultCustom = {
      eventName: cleanName,
      eventDate: new Date().toLocaleDateString("tr-TR"),
    };

    db.prepare(`
      INSERT INTO licenses (id, license_key, package_type, is_used, created_at, buyer_name, order_id, custom_details)
      VALUES (?, ?, 'wedding', 0, ?, ?, ?, ?)
    `).run(
      newId,
      licenseKey,
      now,
      cleanName,
      cleanOrder.toUpperCase(),
      JSON.stringify(defaultCustom)
    );

    return {
      license_key: licenseKey,
      package_type: "wedding",
      buyer_name: cleanName,
      is_used: false,
      custom_details: defaultCustom,
    };
  }

  return null;
}
