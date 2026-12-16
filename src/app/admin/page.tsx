import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Images, PenLine, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/session";

const statuses: Record<string, string> = { PENDING: "Chờ xác nhận", CONFIRMED: "Đã xác nhận", CANCELLED: "Đã hủy", COMPLETED: "Hoàn thành" };
const shortcuts = [
  { href: "/admin/services", title: "Dịch vụ", description: "Danh mục, giá và ảnh dịch vụ", icon: Sparkles },
  { href: "/admin/website", title: "Nội dung website", description: "Giới thiệu, liên hệ và đánh giá", icon: PenLine },
  { href: "/admin/content", title: "Hình ảnh website", description: "Banner và ảnh không gian spa", icon: Images },
];

export default async function AdminDashboard() {
  const session = await getAdminSession();
  if (!session) redirect("/login?error=permission");
  const archiveCheck = await session.client.from("booking_requests").select("deleted_at").eq("organization_id", session.organizationId).limit(1);
  const hasArchive = !archiveCheck.error;
let recentQuery = session.client.from("booking_requests").select("id,customer_name,phone,service_name,requested_at,status").eq("organization_id", session.organizationId);
  if (hasArchive) recentQuery = recentQuery.is("deleted_at", null);
  const recent = await recentQuery.order("created_at", { ascending: false }).limit(5);
  const date = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  return <div className="dashboard dashboard-v2">
    <div className="dashboard-v2-heading"><div><p className="admin-overline">TỔNG QUAN</p><h1>Xin chào, Élora <span>✳</span></h1><p>Theo dõi hoạt động và chăm chút website của spa tại đây.</p></div><div className="dashboard-date"><CalendarDays size={17}/><span>{date}</span></div></div>
    <div className="dashboard-v2-grid"><section className="dashboard-panel dashboard-recent"><div className="dashboard-panel-heading"><div><h2>Yêu cầu gần đây</h2><p>Những lịch hẹn mới nhất từ khách hàng</p></div><Link href="/admin/bookings">Xem tất cả <ArrowRight size={16}/></Link></div>{recent.error ? <p className="dashboard-empty">Không thể tải lịch hẹn. Hãy kiểm tra kết nối và quyền truy cập.</p> : !recent.data?.length ? <p className="dashboard-empty">Chưa có yêu cầu đặt lịch nào.</p> : <div className="admin-table-scroll" role="region" aria-label="Yêu cầu đặt lịch gần đây" tabIndex={0}><table className="admin-table dashboard-recent-table"><thead><tr><th>Khách hàng</th><th>Dịch vụ</th><th>Thời gian mong muốn</th><th>Trạng thái</th></tr></thead><tbody>{recent.data.map(item => <tr key={item.id}><td data-label="Khách hàng"><strong>{item.customer_name}</strong><span className="table-subtext">{item.phone}</span></td><td data-label="Dịch vụ">{item.service_name}</td><td data-label="Thời gian">{new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(item.requested_at))}</td><td data-label="Trạng thái"><span className={`table-status status-${item.status.toLowerCase()}`}>{statuses[item.status] ?? item.status}</span></td></tr>)}</tbody></table></div>}</section>
    <section className="dashboard-panel dashboard-shortcuts"><div className="dashboard-panel-heading"><div><h2>Quản lý website</h2><p>Truy cập nhanh các mục thường dùng</p></div></div><div className="dashboard-shortcut-list">{shortcuts.map(({href,title,description,icon:Icon}) => <Link href={href} key={href}><span className="dashboard-v2-icon"><Icon size={19}/></span><span><strong>{title}</strong><small>{description}</small></span><ArrowUpRight size={17}/></Link>)}</div></section></div>
  </div>;
}


