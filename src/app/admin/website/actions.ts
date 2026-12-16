"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { typographyKeys } from "@/lib/typography";
import { getAdminSession } from "@/lib/supabase/session";
const keys = ["hero_title", "hero_description", "about_title", "about_description", "why_choose", "recruitment", "contact_phone", "contact_email", "contact_address", "footer_text"] as const;
export async function saveContent(form: FormData) {
 const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
 const values = Object.fromEntries(keys.map(key => [key, String(form.get(key) ?? "").trim()]));
 if (Object.values(values).some(value => value.length > 3000) || (values.contact_email && !z.email().safeParse(values.contact_email).success) || (values.contact_phone && !/^[+0-9 ()-]{8,20}$/.test(values.contact_phone))) redirect("/admin/website?error=invalid");
 const typography: Record<string, { font: string; size: string; bold: boolean; italic: boolean }> = {};
 if (form.has("hero_title_font")) {
   for (const key of typographyKeys) {
     const font = String(form.get(`${key}_font`) ?? ""); const size = String(form.get(`${key}_size`) ?? "");
     if (!["default", "arial", "tahoma", "verdana"].includes(font) || !["default", "small", "large", "larger"].includes(size)) redirect("/admin/website?error=invalid");
     typography[key] = { font, size, bold: form.get(`${key}_bold`) === "on", italic: form.get(`${key}_italic`) === "on" };
   }
 }
 const { error } = await session.client.from("website_content").upsert({ organization_id: session.organizationId, ...values, ...(form.has("hero_title_font") ? { typography } : {}), updated_at: new Date().toISOString() });
 if (error) redirect("/admin/website?error=save"); revalidatePath("/"); revalidatePath("/careers"); revalidatePath("/booking"); revalidatePath("/admin/website"); redirect("/admin/website?success=1");
}
export async function saveReview(form: FormData) {
 const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
 const id = String(form.get("id") ?? ""); const author = String(form.get("author") ?? "").trim(); const body = String(form.get("body") ?? "").trim();
 if ((id && !z.uuid().safeParse(id).success) || !author || author.length > 120 || !body || body.length > 1000) redirect("/admin/website?error=invalid");
 const values = { author_name: author, body, published: form.get("published") === "on" };
 const result = id ? await session.client.from("website_reviews").update(values).eq("id", id).eq("organization_id", session.organizationId).select("id").maybeSingle() : await session.client.from("website_reviews").insert({ ...values, organization_id: session.organizationId }).select("id").maybeSingle();
 if (result.error || !result.data) redirect("/admin/website?error=save"); revalidatePath("/"); redirect("/admin/website?success=1");
}
export async function deleteReview(form: FormData) {
 const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
 const id = z.uuid().safeParse(form.get("id"));
 if (!id.success) redirect("/admin/website?error=invalid");
 const { data, error } = await session.client.from("website_reviews").delete().eq("id", id.data).eq("organization_id", session.organizationId).select("id").maybeSingle();
 if (error || !data) redirect("/admin/website?error=delete");
 revalidatePath("/"); revalidatePath("/admin/website"); redirect("/admin/website?success=deleted");
}

