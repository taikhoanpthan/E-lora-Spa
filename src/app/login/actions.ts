"use server";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/session";

export async function login(form: FormData) {
  const client = await createSessionClient();
  if (!client) redirect("/login?error=config");
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=login");
  redirect("/admin");
}

export async function logout() {
  const client = await createSessionClient();
  if (client) await client.auth.signOut();
  redirect("/login");
}
