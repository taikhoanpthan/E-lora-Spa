import { getWebsiteMedia } from "@/lib/website-media";
import { uploadMedia } from "./actions";

export const dynamic = "force-dynamic";
const placements = [{ id: "home_hero", name: "Banner trang chủ", description: "Ảnh lớn phía sau phần giới thiệu đầu trang. Nên dùng ảnh ngang." }, { id: "home_intro", name: "Ảnh giới thiệu", description: "Ảnh không gian spa bên cạnh phần giới thiệu." }];
export default async function ContentPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const params = await searchParams;
  const media = await getWebsiteMedia();
  return <><p className="eyebrow">WEBSITE</p><h1 className="cms-title">Quản lý hình ảnh</h1><p className="cms-description">Chọn ảnh của spa để hiển thị trên trang chủ. Hỗ trợ JPG, PNG, WebP tối đa 5 MB.</p>{params.success && <p className="form-success" role="status">Đã cập nhật ảnh thành công.</p>}{params.error && <p className="form-error" role="alert">{params.error === "organization" ? "Tổ chức của tài khoản chưa khớp với cấu hình website." : params.error === "invalid" ? "Ảnh không hợp lệ hoặc vượt quá dung lượng cho phép." : "Không thể lưu ảnh. Vui lòng kiểm tra kết nối và quyền truy cập."}</p>}<div className="cms-grid">{placements.map(item => <section className="cms-card" key={item.id}><div className="cms-preview">{media[item.id] ? <div role="img" aria-label={media[item.id].alt || item.name} style={{ backgroundImage: `url(${JSON.stringify(media[item.id].url)})` }} /> : <span>Chưa có ảnh</span>}</div><h2>{item.name}</h2><p>{item.description}</p><form action={uploadMedia} className="cms-form"><input type="hidden" name="placement" value={item.id}/><label>Chọn ảnh<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required /></label><label>Mô tả ảnh<input name="alt" maxLength={200} placeholder="Ví dụ: Không gian spa thư giãn" /></label><button className="button" type="submit">Tải ảnh và lưu</button></form></section>)}</div></>;
}
