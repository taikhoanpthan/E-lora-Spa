"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/session";
import sharp from "sharp";

export async function uploadMedia(form: FormData) {
  const session = await getAdminSession();
  if (!session) redirect("/login?error=permission");
  const placement = String(form.get("placement") ?? "");
  const alt = String(form.get("alt") ?? "").trim();
  const file = form.get("image");
  const selectedOrg = process.env.NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID;
  if (!selectedOrg || selectedOrg !== session.organizationId) redirect("/admin/content?error=organization");
  if (!['home_hero', 'home_intro'].includes(placement) || !(file instanceof File) || file.size === 0 || file.size > 5 * 1024 * 1024 || alt.length > 200) redirect("/admin/content?error=invalid");
  let bytes: Buffer;
  try {
    const input = Buffer.from(await file.arrayBuffer());
    const metadata = await sharp(input, { limitInputPixels: 40000000 }).metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format ?? '')) redirect("/admin/content?error=invalid");
    bytes = await sharp(input, { limitInputPixels: 40000000 }).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
  } catch { redirect("/admin/content?error=invalid"); }
  const path = `${session.organizationId}/${placement}/${crypto.randomUUID()}.webp`;
  const { error: uploadError } = await session.client.storage.from("website-media").upload(path, bytes, { contentType: "image/webp", upsert: false });
  if (uploadError) redirect("/admin/content?error=upload");
  const { error } = await session.client.from("website_media").upsert({ organization_id: session.organizationId, placement, storage_path: path, alt_text: alt, updated_at: new Date().toISOString() });
  if (error) redirect("/admin/content?error=save");
  revalidatePath("/");
  revalidatePath("/admin/content");
  redirect("/admin/content?success=1");
}
