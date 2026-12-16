import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, ExternalLink } from "lucide-react";
import { getAdminSession } from "@/lib/supabase/session";
import { logout } from "@/app/login/actions";
import { AdminNav } from "@/components/admin-nav";

export const metadata = { robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
  return <div className="admin-shell"><aside className="admin-sidebar"><Link className="admin-brand" href="/admin"><span className="admin-brand-mark">É</span><span>Élora <small>SPA MANAGEMENT</small></span></Link><p className="admin-nav-label">KHÔNG GIAN QUẢN TRỊ</p><AdminNav/><div className="admin-sidebar-footer"><Link href="/" className="admin-view-site"><ExternalLink size={17}/> Xem website</Link><form action={logout}><button type="submit"><LogOut size={17}/> Đăng xuất</button></form></div></aside><div className="admin-main"><header className="admin-topbar"><span>ÉLORA <span className="admin-topbar-divider">/</span> QUẢN TRỊ</span><div className="admin-topbar-actions"><Link href="/">Xem website <ExternalLink size={15}/></Link><form action={logout} className="admin-mobile-logout"><button type="submit" aria-label="Đăng xuất"><LogOut size={18}/></button></form></div></header><main className="admin-content">{children}</main></div></div>;
}
