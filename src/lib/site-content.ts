import type { Typography } from "@/lib/typography";
import { getSupabaseServerClient } from "@/lib/supabase/server";
export type SiteContent = { hero_title: string; hero_description: string; about_title: string; about_description: string; why_choose: string; recruitment: string; contact_phone: string; contact_email: string; contact_address: string; footer_text: string; typography?: Typography };
export function getContactDefaults() { return { address: process.env.ELORA_CONTACT_ADDRESS?.trim() || "", phone: process.env.ELORA_CONTACT_PHONE?.trim() || "" }; }
export function getRecruitmentDefault() { return process.env.ELORA_RECRUITMENT?.trim() || ""; }
export async function getSiteContent() {
  const client = getSupabaseServerClient(); const organization = process.env.NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID;
  if (!client || !organization) return { content: null, reviews: [] };
  const [content, reviews, typography] = await Promise.all([
    client.from("website_content").select("hero_title,hero_description,about_title,about_description,why_choose,recruitment,contact_phone,contact_email,contact_address,footer_text").eq("organization_id", organization).maybeSingle(),
    client.from("website_reviews").select("id,author_name,body").eq("organization_id", organization).eq("published", true).order("created_at", { ascending: false }).limit(12),
    client.from("website_content").select("typography").eq("organization_id", organization).maybeSingle(),
  ]);
  return { content: content.data ? { ...content.data, typography: typography.data?.typography ?? {} } as SiteContent : null, reviews: (reviews.data ?? []) as { id: string; author_name: string; body: string }[] };
}

