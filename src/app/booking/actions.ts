"use server";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { bookingSchema, vietnamTimeToDate } from "@/lib/booking-validation";
export async function submitBooking(form: FormData) {
 const client = getSupabaseServerClient(); const organization = process.env.NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID;
 if (!client || !organization) redirect("/booking?error=unavailable");
 const parsed = bookingSchema.safeParse({ service:form.get("service"), name:form.get("name"), phone:form.get("phone"), email:String(form.get("email") ?? "").trim(), notes:form.get("notes"), datetime:form.get("datetime") });
 if (!parsed.success) redirect("/booking?error=invalid");
 const date = vietnamTimeToDate(parsed.data.datetime); if (!date || date.getTime() <= Date.now()) redirect("/booking?error=invalid");
 const { error } = await client.rpc("submit_booking_request", { target_org: organization, target_service: parsed.data.service, customer_name: parsed.data.name, customer_phone: parsed.data.phone, customer_email: parsed.data.email, customer_notes: parsed.data.notes, requested_time: date.toISOString() });
 if (error) redirect("/booking?error=submit"); redirect("/booking?success=1");
}
