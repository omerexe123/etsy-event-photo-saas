import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { EventItem, PhotoItem, ThemeSettings, LicenseItem, PackageType } from "@/types";

let dbInstance: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (dbInstance) {
    return dbInstance;
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "database.sqlite");
  dbInstance = new Database(dbPath);

  // WAL modu ile yüksek performans
  dbInstance.pragma("journal_mode = WAL");

  // Tabloları oluştur
  dbInstance.exec(`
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
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_photos_event_id ON photos(event_id, created_at DESC);
  `);

  // Kolon kontrolü (Eski SQLite veritabanlarında events tablosuna license_id & package_type ekleme)
  try {
    const tableInfo = dbInstance.prepare("PRAGMA table_info(events)").all() as { name: string }[];
    const columnNames = tableInfo.map((c) => c.name);
    if (!columnNames.includes("license_id")) {
      dbInstance.exec("ALTER TABLE events ADD COLUMN license_id TEXT;");
    }
    if (!columnNames.includes("package_type")) {
      dbInstance.exec("ALTER TABLE events ADD COLUMN package_type TEXT NOT NULL DEFAULT 'mega_bundle';");
    }
  } catch (e) {
    console.warn("Migration warning:", e);
  }

  // Varsayılan Test Lisans Anahtarlarını Tohumla (Seed)
  const seedLicenses: { key: string; pkg: PackageType }[] = [
    { key: "NY-2026-TEST", pkg: "newyear" },
    { key: "WED-2026-TEST", pkg: "wedding" },
    { key: "MEGA-2026-TEST", pkg: "mega_bundle" },
    // Birkaç ekstra hazır lisans
    { key: "WET-2026-DEMO", pkg: "wedding" },
    { key: "MEGA-2026-VIP", pkg: "mega_bundle" },
  ];

  const checkStmt = dbInstance.prepare("SELECT id FROM licenses WHERE license_key = ?");
  const insertStmt = dbInstance.prepare(`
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

  return dbInstance;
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

export function getPhotosByEventIdSqlite(eventId: string): PhotoItem[] {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT id, event_id, image_url, uploader_name, caption, created_at
    FROM photos
    WHERE event_id = ?
    ORDER BY created_at DESC
  `);

  return stmt.all(eventId) as PhotoItem[];
}

export function getPhotosCountSqlite(eventId: string): number {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT COUNT(*) as count
    FROM photos
    WHERE event_id = ?
  `);

  const res = stmt.get(eventId) as { count: number };
  return res?.count || 0;
}

export function createPhotoSqlite(input: {
  event_id: string;
  image_url: string;
  uploader_name?: string | null;
  caption?: string | null;
}): PhotoItem {
  const db = getDatabase();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO photos (id, event_id, image_url, uploader_name, caption, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    input.event_id,
    input.image_url,
    input.uploader_name || null,
    input.caption || null,
    createdAt
  );

  return {
    id,
    event_id: input.event_id,
    image_url: input.image_url,
    uploader_name: input.uploader_name || null,
    caption: input.caption || null,
    created_at: createdAt,
  };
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
