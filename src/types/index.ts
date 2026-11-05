export type EventCategory = "wedding" | "newyear" | "party" | "corporate" | "mega_bundle";
export type PackageTier = "starter" | "plus" | "pro";

export type CompoundPackageType =
  | "wedding_starter"
  | "wedding_plus"
  | "wedding_pro"
  | "newyear_starter"
  | "newyear_plus"
  | "newyear_pro"
  | "party_starter"
  | "party_plus"
  | "party_pro"
  | "corporate_starter"
  | "corporate_plus"
  | "corporate_pro";

export type LegacyPackageType = "starter" | "newyear" | "wedding" | "corporate" | "mega_bundle";

export type PackageType = LegacyPackageType | CompoundPackageType;

export interface LicenseItem {
  id: string;
  license_key: string;
  package_type: PackageType;
  is_used: boolean;
  created_at: string;
  used_at?: string | null;
}

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor?: string;
  tertiaryColor?: string;
  backgroundColor: string;
  textColor: string;
  welcomeTitle: string;
  welcomeMessage: string;
  extraNote?: string;
  eventDate?: string;
  buttonColor: string;
  buttonTextColor: string;
  accentColor: string;
  fontFamily: string;
  backgroundType: "color" | "image";
  backgroundImageUrl?: string;
  backgroundBlur?: number; // Blur miktarı (0px - 20px arası)
  paletteId?: string;
  templateId?: string;
  requireModeration?: boolean; // Canlı duvara düşmeden önce admin onayı zorunlu mu?
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  admin_password?: string;
  license_id?: string;
  package_type: PackageType;
  theme_settings: ThemeSettings;
  created_at: string;
  photos_count?: number;
}

export interface PhotoItem {
  id: string;
  event_id: string;
  image_url: string;
  uploader_name?: string | null;
  caption?: string | null;
  created_at: string;
  is_approved?: boolean;
  is_flagged?: boolean;
}

export interface CreateEventInput {
  title: string;
  slug: string;
  admin_password: string;
  license_key: string;
  event_date?: string;
  extra_note?: string;
  theme_settings?: Partial<ThemeSettings>;
}

export interface UpdateThemeInput {
  theme_settings: ThemeSettings;
  title?: string;
}
