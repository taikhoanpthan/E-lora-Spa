import { ServiceCardImage } from "@/components/service-card-image";
import { ScrollHeader } from "@/components/scroll-header";
import { BrandLogo } from "@/components/brand-logo";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, Search, Sparkles, X } from "lucide-react";
import "./services.css";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const supabase = getSupabaseServerClient();
  let services: { id: string; name: string; description: string | null; price_vnd: number; sale_price_vnd: number | null; duration_minutes: number; image_path: string | null }[] = [];
  let error = !supabase;
  if (supabase) {
    let request = supabase.from("services").select("id,name,description,price_vnd,sale_price_vnd,duration_minutes,image_path").eq("active", true).order("sort_order");
    if (query) request = request.ilike("name", `%${query.replace(/[%_\\]/g, "\\$&")}%`);
    let result: { data: typeof services | null; error: { code: string } | null } = await request;
    if (result.error?.code === "42703") {
      let fallback = supabase.from("services").select("id,name,description,price_vnd,sale_price_vnd,duration_minutes").eq("active", true).order("sort_order");
      if (query) fallback = fallback.ilike("name", `%${query.replace(/[%_\\]/g, "\\$&")}%`);
      const previous = await fallback;
      result = { error: previous.error, data: previous.data?.map(service => ({ ...service, image_path: null })) ?? null };
    }
    error = !!result.error;
    services = result.data ?? [];
  }
  const galleryImages: Record<string, string[]> = {};
  if (supabase && services.length) {
    const gallery = await supabase.from("service_gallery").select("service_id,image_url").in("service_id", services.map(service => service.id)).order("created_at");
    for (const item of gallery.data ?? []) (galleryImages[item.service_id] ??= []).push(item.image_url);
  }
  return <main className="services-screen"><ScrollHeader className="site-header services-header"><Link className="brand" href="/" aria-label="Élora - Trang chủ"><BrandLogo /></Link><Link className="services-back" href="/"><ArrowLeft size={16}/> Về trang chủ</Link></ScrollHeader>
    <section className="services-hero"><div className="services-hero-inner"><div><p className="services-kicker"><span/> TRẢI NGHIỆM TẠI ÉLORA</p><h1>Chăm sóc bạn,<br/><em>từ những điều nhỏ nhất.</em></h1><p className="services-hero-description">Dành thời gian cho bản thân và khám phá những dịch vụ được Élora chăm chút dành riêng cho bạn.</p><a href="#danh-sach" className="services-explore">Khám phá dịch vụ <ArrowRight size={17}/></a></div><div className="services-hero-art" aria-hidden="true"><Sparkles size={34} strokeWidth={1}/><span>É</span><small>HAIR · NAILS · SPA</small></div></div></section>
    <section className="services-content" id="danh-sach"><div className="services-section-heading"><div><p className="services-kicker"><span/> DÀNH CHO BẠN</p><h2>Chọn một chút yêu chiều</h2><p>Tìm trải nghiệm phù hợp với bạn hôm nay.</p></div><form className="services-search" action="/services" role="search"><Search size={19} aria-hidden="true"/><input name="q" defaultValue={query} aria-label="Tìm kiếm dịch vụ" placeholder="Tìm dịch vụ..."/>{query && <Link href="/services" aria-label="Xóa tìm kiếm"><X size={17}/></Link>}<button type="submit">Tìm kiếm</button></form></div>
    {error ? <div className="services-empty" role="alert"><h3>Chưa thể tải dịch vụ</h3><p>Vui lòng quay lại sau hoặc liên hệ với Élora để được hỗ trợ.</p></div> : services.length === 0 ? <div className="services-empty"><Sparkles size={26}/><h3>Chưa tìm thấy dịch vụ phù hợp</h3><p>Hãy thử tìm bằng từ khóa khác hoặc xem lại tất cả dịch vụ.</p>{query && <Link href="/services">Xem tất cả dịch vụ <ArrowRight size={16}/></Link>}</div> : <><div className="services-results">{query ? `Kết quả cho “${query}”` : "TẤT CẢ DỊCH VỤ"}<span>{services.length} dịch vụ</span></div><div className="services-cards">{services.map(service => <article className="services-card" key={service.id}><Link href={`/services/${service.id}`} className="services-card-image" aria-label={`Xem chi tiết ${service.name}`}><ServiceCardImage name={service.name} urls={[...(service.image_path && supabase ? [supabase.storage.from("website-media").getPublicUrl(service.image_path).data.publicUrl] : []), ...(galleryImages[service.id] ?? [])]}/><span className="services-duration"><Clock3 size={14}/> {service.duration_minutes} phút</span></Link><div className="services-card-body"><p className="services-card-overline">ÉLORA · DỊCH VỤ</p><h3><Link href={`/services/${service.id}`}>{service.name}</Link></h3>{service.description && <p className="services-card-description">{service.description}</p>}<div className="services-card-footer"><div><small>Giá dịch vụ</small><strong>{new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(service.sale_price_vnd ?? service.price_vnd)}</strong>{service.sale_price_vnd !== null && service.sale_price_vnd < service.price_vnd && <del>{new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(service.price_vnd)}</del>}</div><Link href={`/services/${service.id}`}>Xem chi tiết <ArrowRight size={16}/></Link></div></div></article>)}</div></>}
    </section><div className="services-bottom">ÉLORA HAIR · NAILS · SPA <span>Chăm chút cho từng khoảnh khắc của bạn.</span></div></main>;
}


