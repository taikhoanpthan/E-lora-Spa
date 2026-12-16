import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { z } from "zod";
import { ServiceGallery } from "@/components/service-gallery";
import { BrandLogo } from "@/components/brand-logo";
import { ScrollHeader } from "@/components/scroll-header";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import "./detail.css";

export const dynamic = "force-dynamic";
export default async function ServiceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const client = getSupabaseServerClient();
  const organization = process.env.NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID;
  if (!client || !organization) return <main className="detail-message"><h1>Chưa thể tải dịch vụ</h1><p>Vui lòng thử lại sau.</p><Link href="/services">Quay lại dịch vụ</Link></main>;
  const available = await client.rpc("public_booking_services", { target_org: organization });
  if (available.error) return <main className="detail-message"><h1>Chưa thể tải dịch vụ</h1><p>Vui lòng thử lại sau.</p><Link href="/services">Quay lại dịch vụ</Link></main>;
  if (!available.data?.some((item: { id: string }) => item.id === id)) notFound();
  const initial = await client.from("services").select("id,name,description,price_vnd,sale_price_vnd,duration_minutes,image_path").eq("id", id).eq("active", true).maybeSingle();
  let result: { data: {id:string;name:string;description:string | null;price_vnd:number;sale_price_vnd:number | null;duration_minutes:number;image_path:string | null} | null; error: {code:string} | null } = initial;
  if (result.error?.code === "42703") {
    const fallback = await client.from("services").select("id,name,description,price_vnd,sale_price_vnd,duration_minutes").eq("id", id).eq("active", true).maybeSingle();
    result = { error: fallback.error, data: fallback.data ? { ...fallback.data, image_path: null } : null };
  }
  if (result.error) return <main className="detail-message"><h1>Chưa thể tải dịch vụ</h1><p>Vui lòng thử lại sau.</p><Link href="/services">Quay lại dịch vụ</Link></main>;
  const service = result.data;
  if (!service) notFound();
  const [detailResult, galleryResult] = await Promise.all([
    client.from("service_details").select("body").eq("service_id", id).maybeSingle(),
    client.from("service_gallery").select("id,image_url").eq("service_id", id).order("created_at"),
  ]);
  const money = (amount: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount);
  const image = service.image_path ? client.storage.from("website-media").getPublicUrl(service.image_path).data.publicUrl : null;
  const images = [...(image ? [image] : []), ...(galleryResult.data ?? []).map(item => item.image_url)].map((url, index) => ({ url, alt: `${service.name} - ảnh ${index + 1}` }));
  return <main className="service-detail"><ScrollHeader className="site-header detail-header"><Link className="brand" href="/" aria-label="Élora - Trang chủ"><BrandLogo/></Link><Link className="detail-back" href="/services"><ArrowLeft size={16}/> Tất cả dịch vụ</Link></ScrollHeader><div className="detail-content"><nav className="detail-breadcrumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span>/</span><Link href="/services">Dịch vụ</Link><span>/</span><span aria-current="page">{service.name}</span></nav><div className="detail-grid"><ServiceGallery images={images}/><section className="detail-info"><p className="detail-kicker"><span/> TRẢI NGHIỆM TẠI ÉLORA</p><h1>{service.name}</h1><div className="detail-duration"><Clock3 size={17}/> {service.duration_minutes} phút</div><div className="detail-divider"/><p className="detail-label">GIÁ DỊCH VỤ</p><div className="detail-price"><strong>{money(service.sale_price_vnd ?? service.price_vnd)}</strong>{service.sale_price_vnd !== null && service.sale_price_vnd < service.price_vnd && <del>{money(service.price_vnd)}</del>}</div><p className="detail-description">{service.description || "Liên hệ Élora để tìm hiểu thêm về dịch vụ này."}</p><Link className="detail-book" href={`/booking?service=${encodeURIComponent(service.id)}`}>Đặt lịch dịch vụ này <ArrowRight size={18}/></Link><p className="detail-note">Élora sẽ liên hệ để xác nhận thời gian đặt lịch của bạn.</p></section></div>{detailResult.data?.body && <section className="detail-extra"><p className="detail-kicker"><span/> TÌM HIỂU THÊM</p><h2>Chi tiết dịch vụ</h2><p>{detailResult.data.body}</p></section>}</div><footer className="detail-footer">ÉLORA HAIR · NAILS · SPA <span>Chăm chút cho từng khoảnh khắc của bạn.</span></footer></main>;
}



