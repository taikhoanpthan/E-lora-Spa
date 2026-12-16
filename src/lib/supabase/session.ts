import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSessionClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const store = await cookies();
  return createServerClient(url, key, { cookies: {
    getAll: () => store.getAll(),
    setAll: (items) => { try { items.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* Server components cannot write cookies. */ } },
  } });
}

export async function getAdminSession() {
  const client = await createSessionClient();
  if (!client) return null;
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) return null;
  const organizationId = process.env.NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID;
  if (!organizationId) return null;
  const { data } = await client.from("user_roles").select("organization_id,role").eq("user_id", user.id).eq("organization_id", organizationId).in("role", ["OWNER", "MANAGER"]).limit(1).maybeSingle();
  if (!data) return null;
  return { client, organizationId: data.organization_id as string };
}
