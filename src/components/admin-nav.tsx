"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CalendarDays, Images, LayoutDashboard, ListChecks, PenLine } from "lucide-react";

const items = [{ label:"Tổng quan", short:"Tổng quan", href:"/admin", icon:LayoutDashboard }, { label:"Lịch hẹn", short:"Lịch hẹn", href:"/admin/bookings", icon:CalendarDays }, { label:"Dịch vụ", short:"Dịch vụ", href:"/admin/services", icon:ListChecks }, { label:"Nội dung website", short:"Nội dung", href:"/admin/website", icon:PenLine }, { label:"Hình ảnh website", short:"Hình ảnh", href:"/admin/content", icon:Images }];
export function AdminNav() {
  const pathname = usePathname();
  const [pending, setPending] = useState(0);
  useEffect(() => {
    let active = true;
    const load = async () => { try { const response = await fetch("/api/admin/pending-bookings", { cache: "no-store" }); if (response.ok) { const data = await response.json(); if (active && typeof data.count === "number") setPending(data.count); } } catch { /* Keep the last known state during network interruptions. */ } };
    void load(); const timer = window.setInterval(load, 30000);
    const refresh = () => { if (document.visibilityState === "visible") void load(); };
    document.addEventListener("visibilitychange", refresh);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [pathname]);
  return <nav className="admin-nav" aria-label="Điều hướng quản trị">{items.map(({label,short,href,icon:Icon}) => { const active = href === "/admin" ? pathname === href : pathname.startsWith(href); return <Link key={href} href={href} className={active ? "admin-nav-item is-active" : "admin-nav-item"} aria-current={active ? "page" : undefined} aria-label={label}><Icon size={19} strokeWidth={1.6}/><span className="admin-nav-label-full">{label}</span><span className="admin-nav-label-short">{short}</span>{href === "/admin/bookings" && pending > 0 && <span className="admin-nav-dot" aria-label={`${pending} yêu cầu chờ xác nhận`} title={`${pending} yêu cầu chờ xác nhận`}/>}</Link>; })}</nav>;
}

