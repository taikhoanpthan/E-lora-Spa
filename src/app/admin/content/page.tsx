import { redirect } from "next/navigation";
import { Images, Image as ImageIcon, MonitorPlay } from "lucide-react";
import { getAdminSession } from "@/lib/supabase/session";
import { ImageSlot } from "@/components/image-slot";

export const dynamic = "force-dynamic";
const groups = [
  { title: "Banner trang chủ", description: "Những hình ảnh lớn đầu tiên khách nhìn thấy. Hãy ưu tiên ảnh ngang, rõ nét.", icon: MonitorPlay, items: [{ id: "home_hero", name: "Banner 1", description: "Ảnh chính ở đầu trang." }, { id: "home_hero_2", name: "Banner 2", description: "Ảnh thứ hai của banner." }, { id: "home_hero_3", name: "Banner 3", description: "Ảnh thứ ba của banner." }] },
  { title: "Ảnh giới thiệu", description: "Hình ảnh không gian hoặc trải nghiệm tại spa, hiển thị trong phần giới thiệu.", icon: ImageIcon, items: [{ id: "home_intro", name: "Ảnh giới thiệu 1", description: "Ảnh đầu tiên trong phần giới thiệu." }, { id: "home_intro_2", name: "Ảnh giới thiệu 2", description: "Ảnh thứ hai trong slideshow." }, { id: "home_intro_3", name: "Ảnh giới thiệu 3", description: "Ảnh thứ ba trong slideshow." }] },
];
export default async function ContentPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const session = await getAdminSession(); if (!session) redirect("/login?error=permission");
  const params = await searchParams;
  const { data, error } = await session.client.from("website_media").select("placement,storage_path,alt_text").eq("organization_id", session.organizationId);
  const media = Object.fromEntries((data ?? []).map(item => [item.placement, { url: session.client.storage.from("website-media").getPublicUrl(item.storage_path).data.publicUrl, alt: item.alt_text }]));
  const messages: Record<string,string> = { organization: "Tài khoản chưa khớp với cấu hình website.", invalid: "Ảnh không hợp lệ hoặc lớn hơn 5 MB. Hãy chọn ảnh JPG, PNG hoặc WebP.", upload: "Không tải được ảnh. Hãy kiểm tra kết nối và quyền Storage.", remove: "Không thể gỡ ảnh. Hãy kiểm tra quyền và kết nối.", save: "Ảnh đã tải lên nhưng chưa được lưu vào website. Vui lòng thử lại." };
  return <div className="media-admin"><div className="media-page-heading"><div><p className="eyebrow">WEBSITE / HÌNH ẢNH</p><h1 className="cms-title">Thư viện hình ảnh</h1><p className="cms-description">Chăm chút hình ảnh xuất hiện trên website của bạn. Chọn ảnh, xem trước rồi lưu từng vị trí.</p></div><span className="media-heading-icon"><Images size={25}/></span></div>{params.success && <p className="form-success" role="status">{params.success === "removed" ? "Đã gỡ ảnh khỏi website." : "Ảnh đã được cập nhật lên website."}</p>}{params.error && <p className="form-error" role="alert">{messages[params.error] || "Không thể lưu ảnh. Vui lòng thử lại."}</p>}{error ? <p className="form-error" role="alert">Không tải được danh sách ảnh. Hãy kiểm tra kết nối và quyền truy cập.</p> : groups.map(({title,description,icon: Icon,items}) => <section className="media-group" key={title}><div className="media-group-heading"><span><Icon size={20}/></span><div><h2>{title}</h2><p>{description}</p></div></div><div className="image-slots">{items.map(item => <ImageSlot key={item.id} item={item} image={media[item.id]}/>)}</div></section>)}</div>;
}
