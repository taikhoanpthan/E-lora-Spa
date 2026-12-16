"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/supabase/session";
export async function setBookingArchived(form: FormData) {
 const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
 const id = z.uuid().safeParse(form.get("id")); const action = form.get("archive");
 if (!id.success || (action !== "1" && action !== "0")) redirect("/admin/bookings?error=invalid");
 const {data,error} = await session.client.from("booking_requests").update({ deleted_at: action === "1" ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", id.data).eq("organization_id", session.organizationId).select("id").maybeSingle();
 if (error || !data) redirect("/admin/bookings?error=archive");
 revalidatePath("/admin/bookings"); revalidatePath("/admin"); redirect(action === "1" ? "/admin/bookings?success=archived" : "/admin/bookings?success=restored");
}
export async function updateBooking(form:FormData) {
 const session=await getAdminSession(); if(!session) redirect("/login?error=permission");
 const parsed=z.object({id:z.uuid(),status:z.enum(["PENDING","CONFIRMED","CANCELLED","COMPLETED"])}).safeParse({id:form.get("id"),status:form.get("status")});
 if(!parsed.success) redirect("/admin/bookings?error=invalid");
 const { data,error }=await session.client.from("booking_requests").update({status:parsed.data.status,updated_at:new Date().toISOString()}).eq("id",parsed.data.id).eq("organization_id",session.organizationId).select("id").maybeSingle();
 if(error || !data) redirect("/admin/bookings?error=save"); revalidatePath("/admin/bookings"); redirect("/admin/bookings?success=1");
}
export async function updateCustomerDetails(form:FormData) {
 const session=await getAdminSession(); if(!session) redirect("/login?error=permission");
 const parsed=z.object({id:z.uuid(),name:z.string().trim().min(2).max(120),phone:z.string().trim().min(9).max(24).refine(value=>/^(0[0-9]{9,10}|\+84[0-9]{9,10})$/.test(value.replace(/[^0-9+]/g,""))),email:z.union([z.literal(""),z.email()]),notes:z.string().trim().max(1000)}).safeParse({id:form.get("id"),name:form.get("name"),phone:form.get("phone"),email:String(form.get("email") ?? "").trim(),notes:form.get("notes")});
 if(!parsed.success) redirect("/admin/bookings?error=invalid");
 const {data,error}=await session.client.from("booking_requests").update({customer_name:parsed.data.name,phone:parsed.data.phone.replace(/[^0-9+]/g,""),email:parsed.data.email || null,notes:parsed.data.notes || null,updated_at:new Date().toISOString()}).eq("id",parsed.data.id).eq("organization_id",session.organizationId).select("id").maybeSingle();
 if(error || !data) redirect("/admin/bookings?error=save"); revalidatePath("/admin/bookings"); redirect("/admin/bookings?success=1");
}
