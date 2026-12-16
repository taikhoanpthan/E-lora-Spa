"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminSession } from "@/lib/supabase/session";
import sharp from "sharp";

const uuid = z.string().uuid();
const text = z.string().trim().min(1).max(120);
const integer = z.string().regex(/^\d+$/).transform(Number).refine(Number.isSafeInteger);
const serviceSchema = z.object({ id: z.union([uuid, z.literal("")]), category_id: uuid, name: text, slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120), description: z.string().trim().max(3000), price_vnd: integer.refine(n => n <= 1000000000), sale_price_vnd: z.union([z.literal(""), integer.refine(n => n <= 1000000000)]), duration_minutes: integer.refine(n => n >= 1 && n <= 1440), active: z.boolean() }).refine(x => x.sale_price_vnd === "" || x.sale_price_vnd <= x.price_vnd);
const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
const done = (error?: string): never => { revalidatePath("/admin/services"); revalidatePath("/services"); redirect(error ? `/admin/services?error=${error}` : "/admin/services?success=1"); };

export async function createBranch(form: FormData) {
  const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
  const name = text.safeParse(form.get("name")); if (!name.success) done("invalid");
  const { error } = await session.client.from("branches").insert({ organization_id: session.organizationId, name: name.data });
  done(error ? "save" : undefined);
}
export async function createCategory(form: FormData) {
  const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
  const name = text.safeParse(form.get("name")); const branch = uuid.safeParse(form.get("branch_id"));
  if (!name.success || !branch.success) return done("invalid");
  if (!slugify(name.data)) return done("invalid");
  const { data: branchData } = await session.client.from("branches").select("id").eq("id", branch.data).eq("organization_id", session.organizationId).maybeSingle();
  if (!branchData) done("permission");
  const { error } = await session.client.from("service_categories").insert({ branch_id: branch.data, name: name.data, slug: slugify(name.data) });
  done(error ? "save" : undefined);
}
export async function deleteCategory(form: FormData) {
  const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
  const id = uuid.safeParse(form.get("id")); if (!id.success) return done("invalid");
  const { data, error } = await session.client.rpc("delete_empty_service_category", { target_org: session.organizationId, target_category: id.data });
  if (error || data === "not_found") return done("category_delete");
  if (data === "not_empty") return done("category_not_empty");
  if (data !== "deleted") return done("category_delete");
  revalidatePath("/"); revalidatePath("/booking"); done();
}
async function prepareImage(file: File): Promise<Buffer | null> {
  if (!file.size || file.size > 5 * 1024 * 1024) return null;
  try {
    const input = Buffer.from(await file.arrayBuffer());
    const metadata = await sharp(input, { limitInputPixels: 40000000, animated: false }).metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format ?? '') || (metadata.pages ?? 1) > 1) return null;
    return await sharp(input, { limitInputPixels: 40000000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
  } catch { return null; }
}

export async function saveService(form: FormData) {
  const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
  const name = String(form.get("name") ?? "");
  const parsed = serviceSchema.safeParse({ id: String(form.get("id") ?? ""), category_id: String(form.get("category_id") ?? ""), name, slug: String(form.get("slug") ?? "").trim() || slugify(name), description: String(form.get("description") ?? ""), price_vnd: String(form.get("price_vnd") ?? ""), sale_price_vnd: String(form.get("sale_price_vnd") ?? ""), duration_minutes: String(form.get("duration_minutes") ?? ""), active: form.get("active") === "on" });
  if (!parsed.success) return done("invalid");
  const { id, ...values } = parsed.data;
  const file = form.get("image");
  const image = !id && file instanceof File && file.size > 0 ? await prepareImage(file) : null;
  if (!id && file instanceof File && file.size > 0 && !image) return done("image_invalid");
  const galleryFiles = !id ? form.getAll("gallery_images").filter((item): item is File => item instanceof File && item.size > 0) : [];
  const galleryUrls = !id ? String(form.get("gallery_urls") ?? "").split(/\r?\n/).map(value => value.trim()).filter(Boolean) : [];
  const detailBody = !id ? String(form.get("detail_body") ?? "").trim() : "";
  if (galleryFiles.length + galleryUrls.length > 4 || detailBody.length > 12000) return done("gallery_limit");
  for (const value of galleryUrls) {
    let parsedUrl: URL;
    try { parsedUrl = new URL(value); } catch { return done("gallery_invalid"); }
    if (parsedUrl.protocol !== "https:" || parsedUrl.username || parsedUrl.password || value.length > 2048) return done("gallery_invalid");
  }
  const galleryBytes = await Promise.all(galleryFiles.map(prepareImage));
  if (galleryBytes.some(bytes => !bytes)) return done("image_invalid");
  if (galleryFiles.length || galleryUrls.length || detailBody) {
    const [galleryCheck, detailsCheck] = await Promise.all([session.client.from("service_gallery").select("id").limit(1), session.client.from("service_details").select("service_id").limit(1)]);
    if (galleryCheck.error || detailsCheck.error) return done("details_save");
  }
  const { data: category } = await session.client.from("service_categories").select("id,branches!inner(organization_id)").eq("id", values.category_id).eq("branches.organization_id", session.organizationId).maybeSingle();
  if (!category) done("permission");
  if (id) {
    const { data: existing } = await session.client.from("services").select("id,service_categories!inner(branches!inner(organization_id))").eq("id", id).eq("service_categories.branches.organization_id", session.organizationId).maybeSingle();
    if (!existing) done("permission");
  }
  const payload = { ...values, sale_price_vnd: values.sale_price_vnd === "" ? null : values.sale_price_vnd, updated_at: new Date().toISOString() };
  const result = id ? await session.client.from("services").update(payload).eq("id", id).select("id").maybeSingle() : await session.client.from("services").insert(payload).select("id").maybeSingle();
  if (result.error || !result.data) return done("save");
  const savedServiceId = result.data.id;
  if (image) {
    const path = `${session.organizationId}/services/${result.data.id}/${crypto.randomUUID()}.webp`;
    const uploaded = await session.client.storage.from("website-media").upload(path, image, { contentType: "image/webp", upsert: false });
    if (uploaded.error) return done("created_image_failed");
    const updated = await session.client.from("services").update({ image_path: path }).eq("id", result.data.id).select("id").maybeSingle();
    if (updated.error || !updated.data) return done("created_image_failed");
  }
  if (!id && detailBody) {
    const saved = await session.client.from("service_details").insert({ service_id: result.data.id, body: detailBody });
    if (saved.error) return done("created_details_failed");
  }
  for (const bytes of galleryBytes) {
    if (!bytes) return done("created_details_failed");
    const path = `${session.organizationId}/services/${result.data.id}/${crypto.randomUUID()}.webp`;
    const uploaded = await session.client.storage.from("website-media").upload(path, bytes, { contentType: "image/webp", upsert: false });
    if (uploaded.error) return done("created_details_failed");
    galleryUrls.push(session.client.storage.from("website-media").getPublicUrl(path).data.publicUrl);
  }
  if (galleryUrls.length) {
    const saved = await session.client.from("service_gallery").insert(galleryUrls.map(image_url => ({ service_id: savedServiceId, image_url })));
    if (saved.error) return done("created_details_failed");
  }
  revalidatePath("/"); done();
}

export async function saveServiceImage(form: FormData) {
  const session = await getAdminSession();
  if (!session) redirect("/login?error=permission");
  const id = uuid.safeParse(form.get("id"));
  const file = form.get("image");
  if (!id.success || !(file instanceof File) || file.size === 0 || file.size > 5 * 1024 * 1024) return done("image_invalid");
  const { data: service, error: lookupError } = await session.client.from("services")
    .select("id,service_categories!inner(branches!inner(organization_id))")
    .eq("id", id.data).eq("service_categories.branches.organization_id", session.organizationId).maybeSingle();
  if (lookupError || !service) return done("permission");
  let bytes: Buffer;
  try {
    const input = Buffer.from(await file.arrayBuffer());
    const metadata = await sharp(input, { limitInputPixels: 40000000, animated: false }).metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format ?? '') || (metadata.pages ?? 1) > 1) return done("image_invalid");
    bytes = await sharp(input, { limitInputPixels: 40000000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
  } catch { return done("image_invalid"); }
  const path = `${session.organizationId}/services/${id.data}/${crypto.randomUUID()}.webp`;
  const { error: uploadError } = await session.client.storage.from("website-media").upload(path, bytes, { contentType: "image/webp", upsert: false });
  if (uploadError) return done("image_upload");
  const { data: updated, error: saveError } = await session.client.from("services").update({ image_path: path, updated_at: new Date().toISOString() }).eq("id", id.data).select("id").maybeSingle();
  if (saveError || !updated) return done("image_save");
  done();
}

export async function clearServiceImage(form: FormData) {
  const session = await getAdminSession();
  if (!session) redirect("/login?error=permission");
  const id = uuid.safeParse(form.get("id"));
  if (!id.success) return done("image_invalid");
  const { data: service, error: lookupError } = await session.client.from("services").select("id,service_categories!inner(branches!inner(organization_id))").eq("id", id.data).eq("service_categories.branches.organization_id", session.organizationId).maybeSingle();
  if (lookupError || !service) return done("permission");
  const { data, error } = await session.client.from("services").update({ image_path: null, updated_at: new Date().toISOString() }).eq("id", id.data).select("id").maybeSingle();
  if (error || !data) return done("image_save");
  done();
}

export async function setServiceArchived(form: FormData) {
  const session = await getAdminSession();
  if (!session) redirect("/login?error=permission");
  const id = uuid.safeParse(form.get("id"));
  const action = form.get("archive");
  if (!id.success || (action !== "1" && action !== "0")) redirect("/admin/services?error=invalid");
  const { data, error } = await session.client.rpc("set_service_archived", { target_org: session.organizationId, target_service: id.data, archive: action === "1" });
  if (error || data !== true) redirect("/admin/services?error=archive");
  revalidatePath("/"); revalidatePath("/services"); revalidatePath("/booking"); revalidatePath("/admin/services");
  redirect(action === "1" ? "/admin/services?success=archived" : "/admin/services?success=restored");
}

async function authorizedService(id: string) {
  const session = await getAdminSession();
  if (!session) redirect("/login?error=permission");
  if (!uuid.safeParse(id).success) return done("invalid");
  const { data, error } = await session.client.from("services").select("id,service_categories!inner(branches!inner(organization_id))").eq("id", id).eq("service_categories.branches.organization_id", session.organizationId).maybeSingle();
  if (error || !data) return done("permission");
  return session;
}
export async function saveServiceDetails(form: FormData) {
  const id = String(form.get("id") ?? "");
  const session = await authorizedService(id);
  const body = String(form.get("body") ?? "").trim();
  if (body.length > 12000) return done("invalid");
  const { error } = await session.client.from("service_details").upsert({ service_id: id, body });
  if (error) return done("details_save");
  revalidatePath(`/services/${id}`); done();
}
export async function addServiceGalleryImage(form: FormData) {
  const id = String(form.get("id") ?? "");
  const session = await authorizedService(id);
  const file = form.get("image");
  const external = String(form.get("image_url") ?? "").trim();
  const hasFile = file instanceof File && file.size > 0;
  if (hasFile === Boolean(external)) return done("gallery_invalid");
  let imageUrl = external;
  if (hasFile) {
    const bytes = await prepareImage(file);
    if (!bytes) return done("image_invalid");
    const path = `${session.organizationId}/services/${id}/${crypto.randomUUID()}.webp`;
    const { error } = await session.client.storage.from("website-media").upload(path, bytes, { contentType: "image/webp", upsert: false });
    if (error) return done("image_upload");
    imageUrl = session.client.storage.from("website-media").getPublicUrl(path).data.publicUrl;
  } else {
    try { const parsed = new URL(external); if (parsed.protocol !== "https:" || parsed.username || parsed.password || external.length > 2048) return done("gallery_invalid"); } catch { return done("gallery_invalid"); }
  }
  const { error } = await session.client.from("service_gallery").insert({ service_id: id, image_url: imageUrl });
  if (error) return done("details_save");
  revalidatePath(`/services/${id}`); done();
}
export async function removeServiceGalleryImage(form: FormData) {
  const id = String(form.get("id") ?? "");
  const session = await authorizedService(id);
  const imageId = uuid.safeParse(form.get("image_id"));
  if (!imageId.success) return done("invalid");
  const { data, error } = await session.client.from("service_gallery").delete().eq("id", imageId.data).eq("service_id", id).select("id").maybeSingle();
  if (error || !data) return done("details_save");
  revalidatePath(`/services/${id}`); done();
}


