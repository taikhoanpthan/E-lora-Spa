import { getSupabaseServerClient } from "@/lib/supabase/server";
export async function getFeaturedServices() {
  const client = getSupabaseServerClient(); const organization = process.env.NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID;
  if (!client || !organization) return [];
  const { data, error } = await client.rpc("public_booking_services", { target_org: organization });
  if (error || !data?.length) return [];
  const ids: string[] = data.slice(0, 4).map((item: { id: string }) => item.id);
  const [result, gallery] = await Promise.all([
    client.from("services").select("id,name,image_path").in("id", ids).eq("active", true),
    client.from("service_gallery").select("service_id,image_url").in("service_id", ids).order("created_at"),
  ]);
  if (result.error || !result.data) return [];
  const byId = new Map(result.data.map(service => [service.id, service]));
  const galleryImages: Record<string, string[]> = {};
  for (const item of gallery.data ?? []) (galleryImages[item.service_id] ??= []).push(item.image_url);
  return ids.map(id => byId.get(id)).filter((service): service is NonNullable<typeof service> => Boolean(service)).map(service => ({ id: service.id as string, name: service.name as string, images: [...(service.image_path ? [client.storage.from("website-media").getPublicUrl(service.image_path).data.publicUrl] : []), ...(galleryImages[service.id] ?? [])] }));
}
