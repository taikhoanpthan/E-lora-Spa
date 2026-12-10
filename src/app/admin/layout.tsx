import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/session";
import { logout } from "@/app/login/actions";
export const metadata = { robots: { index: false, follow: false } };
const items = [["Tổng quan", "/admin"], ["Hình ảnh website", "/admin/content"]];
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) { const session = await getAdminSession(); if (!session) redirect("/login?error=permission"); return <div className="min-h-screen bg-[var(--ivory)] md:grid md:grid-cols-[16rem_1fr]"><aside className="border-b border-[var(--line)] bg-white p-5 md:border-b-0 md:border-r"><Link className="display text-2xl" href="/admin">Elora <span className="text-sm text-[var(--brown)]">ERP</span></Link><nav className="mt-8 flex gap-1 overflow-x-auto md:flex-col">{items.map(([label, href]) => <Link key={href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm hover:bg-[var(--ivory)]" href={href}>{label}</Link>)}</nav><form action={logout}><button className="mt-8 min-h-11 px-3 text-sm text-[var(--brown)]" type="submit">Đăng xuất</button></form></aside><main className="p-5 md:p-8">{children}</main></div>; }
