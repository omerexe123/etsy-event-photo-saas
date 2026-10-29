import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/utils/supabase/server";
import { getEventBySlugSqlite } from "@/utils/db/sqlite";
import GuestPageClient from "./GuestPageClient";
import type { Metadata } from "next";

const useSqlite = process.env.USE_SQLITE === "true";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  if (useSqlite) {
    const event = getEventBySlugSqlite(slug);
    if (!event) return { title: "Etkinlik Bulunamadı" };
    return {
      title: `${event.title} - Canlı Fotoğraf Albümü`,
      description: event.theme_settings?.welcomeMessage || "Fotoğraflarınızı hemen paylaşın!",
    };
  }

  const supabase = createServerSupabaseClient();
  const { data: event } = await supabase
    .from("events")
    .select("title, theme_settings")
    .eq("slug", slug)
    .maybeSingle();

  if (!event) {
    return {
      title: "Etkinlik Bulunamadı",
    };
  }

  return {
    title: `${event.title} - Canlı Fotoğraf Albümü`,
    description: event.theme_settings?.welcomeMessage || "Fotoğraflarınızı hemen paylaşın!",
  };
}

export default async function GuestPage({ params }: PageProps) {
  const { slug } = await params;

  if (useSqlite) {
    const event = getEventBySlugSqlite(slug);
    if (!event) {
      notFound();
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { admin_password, ...safeEvent } = event;
    return <GuestPageClient event={safeEvent} />;
  }

  const supabase = createServerSupabaseClient();
  const { data: event, error } = await supabase
    .from("events")
    .select("id, title, slug, package_type, license_id, theme_settings, created_at")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !event) {
    notFound();
  }

  return <GuestPageClient event={event} />;
}
