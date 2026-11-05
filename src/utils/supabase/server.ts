import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "placeholder-anon-key";

// Sunucu tarafında varsa daha yetkili olan Service Role Key kullanılır
const supabaseServerKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;

export function isSupabaseConfiguredServer(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "";

  return (
    Boolean(url) &&
    !url.includes("your-project-id") &&
    !url.includes("placeholder") &&
    Boolean(key) &&
    !key.includes("your-anon-key") &&
    !key.includes("placeholder")
  );
}

export function createServerSupabaseClient() {
  return createClient(supabaseUrl, supabaseServerKey, {
    auth: {
      persistSession: false,
    },
  });
}
