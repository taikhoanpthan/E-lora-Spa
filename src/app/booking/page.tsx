import { ScrollHeader } from "@/components/scroll-header";
import Link from "next/link";
import { textStyle } from "@/lib/typography";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, MapPin, Phone, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getContactDefaults, getSiteContent } from "@/lib/site-content";
import { submitBooking } from "./actions";
import { BookingSubmitButton } from "./booking-submit";
import "./booking.css";

export const dynamic = "force-dynamic";
export default async function BookingPage({ searchParams }: { searchParams: Promise<{error?:string;success?:string;service?:string}> }) {
  const params = await searchParams;
  const client = getSupabaseServerClient();
  const organization = process.env.NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID;
  const [result, site] = await Promise.all([client && organization ? client.rpc("public_booking_services", { target_org: organization }) : null, getSiteContent()]);
  const services = (result?.data ?? []) as {id:string;name:string;duration_minutes:number;price_vnd:number}[];
  const selectedService = services.some(service => service.id === params.service) ? params.service : "";
  const defaults = getContactDefaults();
  const phone = site.content?.contact_phone || defaults.phone;
  const address = site.content?.contact_address || defaults.address;
  return <main className="booking-screen">
    <ScrollHeader className="site-header booking-header"><Link className="brand" href="/" aria-label="Élora - Trang chủ"><BrandLogo/></Link><Link href="/" className="booking-back"><ArrowLeft size={16}/> Về trang chủ</Link></ScrollHeader>
    <section className="booking-page booking-layout">
      <div className="booking-intro"><div className="booking-overline"><span/> MỘT KHOẢNG NGHỈ CHO BẠN</div><h1>Chăm sóc bản thân,<br/><em>theo cách của bạn.</em></h1><p>Hãy dành một chút thời gian cho riêng mình. Élora rất mong được đón bạn.</p></div>
      <div className="booking-grid"><div className="booking-main-card"><div className="booking-card-heading"><div className="booking-card-icon"><CalendarDays size={21}/></div><div><p>HẸN GẶP TẠI ÉLORA</p><h2>Gửi yêu cầu đặt lịch</h2><span>Điền thông tin bên dưới để chúng mình liên hệ với bạn.</span></div></div>
      {params.success ? <div className="booking-feedback booking-feedback-success" role="status"><Check size={22}/><div><strong>Đã gửi yêu cầu đặt lịch</strong><p>Élora sẽ liên hệ với bạn để xác nhận thời gian.</p><Link href="/">Về trang chủ <ArrowRight size={15}/></Link></div></div> : result?.error || !result ? <div className="form-error" role="alert">Hiện chưa thể đặt lịch. Vui lòng thử lại sau.</div> : !services.length ? <div className="notice">Hiện chưa có dịch vụ nhận đặt lịch.</div> : <form action={submitBooking} className="cms-form booking-form booking-form-redesign">{params.error && <p className="form-error booking-full" role="alert">Không thể gửi yêu cầu. Vui lòng kiểm tra thông tin và chọn thời gian trong tương lai.</p>}<div className="booking-form-section booking-full"><span>01</span><div><h3>Chọn trải nghiệm</h3><p>Dịch vụ và thời gian bạn mong muốn</p></div></div><label className="booking-full">Dịch vụ <span className="booking-required">*</span><select name="service" required defaultValue={selectedService}><option value="" disabled>Chọn dịch vụ bạn yêu thích</option>{services.map(s => <option value={s.id} key={s.id}>{s.name} · {s.duration_minutes} phút · {new Intl.NumberFormat("vi-VN").format(s.price_vnd)} đ</option>)}</select></label><label className="booking-full">Thời gian mong muốn <span className="booking-required">*</span><input name="datetime" type="datetime-local" required/><small>Giờ Việt Nam (GMT+7)</small></label><div className="booking-form-section booking-full"><span>02</span><div><h3>Thông tin của bạn</h3><p>Để Élora có thể liên hệ xác nhận</p></div></div><label>Họ tên <span className="booking-required">*</span><input name="name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Tên của bạn"/></label><label>Số điện thoại <span className="booking-required">*</span><input name="phone" type="tel" required maxLength={24} autoComplete="tel" placeholder="Số điện thoại liên hệ"/></label><label className="booking-full">Email <span className="booking-optional">(không bắt buộc)</span><input name="email" type="email" maxLength={254} autoComplete="email" placeholder="Địa chỉ email của bạn"/></label><label className="booking-full">Lời nhắn <span className="booking-optional">(không bắt buộc)</span><textarea name="notes" rows={3} maxLength={1000} placeholder="Điều gì bạn muốn Élora lưu ý?"/></label><BookingSubmitButton/><p className="booking-form-footnote booking-full">Bằng việc gửi yêu cầu, bạn đồng ý để Élora liên hệ xác nhận lịch hẹn.</p></form>}</div>
      <aside className="booking-side"><div className="booking-side-top"><Sparkles size={25}/><p>THƯ GIÃN BẮT ĐẦU TỪ ĐÂY</p><h2>Một cuộc hẹn<br/>cho chính mình.</h2><div className="booking-side-line"/><p>Để mọi trải nghiệm tại Élora được chuẩn bị chu đáo, chúng mình sẽ liên hệ xác nhận sau khi nhận yêu cầu.</p></div><div className="booking-side-info"><div><Clock3 size={19}/><p><strong>Lưu ý về lịch hẹn</strong><span>Khung giờ chưa được giữ cho đến khi spa xác nhận.</span></p></div>{phone && <div><Phone size={19}/><p><strong>Cần hỗ trợ?</strong><a href={`tel:${phone.replace(/[^+\d]/g, "")}`}><span style={textStyle(site.content?.typography, "contact_phone")}>{phone}</span></a></p></div>}{address && <div><MapPin size={19}/><p><strong>Ghé thăm Élora</strong><span style={textStyle(site.content?.typography, "contact_address")}>{address}</span></p></div>}</div></aside></div>
    </section><div className="booking-bottom">ÉLORA HAIR · NAILS · SPA <span>Chăm chút cho từng khoảnh khắc của bạn.</span></div>
  </main>;
}



