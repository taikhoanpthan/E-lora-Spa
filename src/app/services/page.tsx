import { BrandLogo } from "@/components/brand-logo";
import Link from "next/link";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const supabase = getSupabaseServerClient();
  let services: { id: string; name: string; description: string | null; price_vnd: number; sale_price_vnd: number | null; duration_minutes: number }[] = [];
  let error = !supabase;
  if (supabase) {
    let request = supabase.from("services").select("id,name,description,price_vnd,sale_price_vnd,duration_minutes").eq("active", true).order("sort_order");
    if (query) request = request.ilike("name", `%${query.replace(/[%_\\]/g, "\\$&")}%`);
    const result = await request;
    error = !!result.error;
    services = result.data ?? [];
  }
  return <main><header className="site-header"><Link className="brand" href="/"><BrandLogo /></Link><Link className="text-link" href="/">Về trang chủ</Link></header><section className="catalog-header"><div className="container"><p className="eyebrow">DỊCH VỤ CỦA CHÚNG TÔI</p><h1>Chăm sóc sắc đẹp & sức khỏe</h1><p>Khám phá những trải nghiệm dành riêng cho bạn.</p></div></section><section className="container catalog"><form className="search-form" action="/services"><input name="q" defaultValue={query} aria-label="Tìm kiếm dịch vụ" placeholder="Tìm dịch vụ..."/><button className="button" type="submit">Tìm kiếm</button></form>{error ? <p className="notice">Hiện chưa thể tải danh sách dịch vụ. Vui lòng quay lại sau.</p> : services.length === 0 ? <p className="notice">Chưa tìm thấy dịch vụ phù hợp.</p> : <div className="catalog-grid">{services.map(service => <article className="service-card" key={service.id}><h2>{service.name}</h2><p>{service.description}</p><p>{service.duration_minutes} phút</p><strong>{new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(service.sale_price_vnd ?? service.price_vnd)}</strong></article>)}</div>}</section></main>;
}
