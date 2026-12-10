import { getSupabaseServerClient } from "@/lib/supabase/server";

export type WebsiteMedia = { placement: string; storage_path: string; alt_text: string };
export async function getWebsiteMedia() {
  const client = getSupabaseServerClient();
  if (!client) return {} as Record<string, { url: string; alt: string }>;
  const organizationId = process.env.NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID;
  if (!organizationId) return {} as Record<string, { url: string; alt: string }>;
  const { data, error } = await client.from("website_media").select("placement,storage_path,alt_text").eq("organization_id", organizationId);
  if (error || !data) return {} as Record<string, { url: string; alt: string }>;
  return Object.fromEntries((data as WebsiteMedia[]).map((item) => [item.placement, { url: client.storage.from("website-media").getPublicUrl(item.storage_path).data.publicUrl, alt: item.alt_text }]));
}
