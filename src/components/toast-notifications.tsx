"use client";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CheckCircle2, CircleAlert, X } from "lucide-react";

type Toast = { message: string; kind: "success" | "error" };
const errors: Record<string, string> = {
  invalid: "Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.", permission: "Tài khoản của bạn không có quyền thực hiện thao tác này.",
  config: "Chưa kết nối được Supabase.", login: "Email hoặc mật khẩu không chính xác.",
  unavailable: "Hiện chưa thể đặt lịch. Vui lòng thử lại sau.", submit: "Không gửi được yêu cầu đặt lịch. Vui lòng thử lại.",
  category_not_empty: "Danh mục còn dịch vụ, hãy chuyển dịch vụ sang danh mục khác trước.",
  created_image_failed: "Dịch vụ đã được tạo nhưng chưa tải được ảnh. Hãy thêm ảnh sau.",
  created_details_failed: "Dịch vụ đã được tạo nhưng chưa lưu đủ nội dung hoặc ảnh. Hãy kiểm tra lại.",
  image_invalid: "Ảnh không hợp lệ hoặc vượt quá 5 MB.", image_upload: "Không tải được ảnh. Kiểm tra kết nối và quyền Storage.",
  gallery_invalid: "Hãy chọn ảnh hoặc nhập URL ảnh HTTPS hợp lệ.", gallery_limit: "Chỉ được thêm tối đa 4 ảnh chi tiết.",
  details_save: "Không lưu được nội dung hoặc ảnh. Hãy kiểm tra kết nối và cơ sở dữ liệu.",
};
export function ToastNotifications() {
  const params = useSearchParams(); const pathname = usePathname();
  const [toast, setToast] = useState<Toast | null>(null);
  useEffect(() => {
    const error = params.get("error"); const success = params.get("success");
    if (!error && !success) return;
    const message = error ? errors[error] ?? "Không thể thực hiện thao tác. Vui lòng thử lại." : success === "archived" ? "Đã chuyển vào mục đã xóa." : success === "restored" ? "Đã khôi phục thành công." : success === "removed" || success === "deleted" ? "Đã xóa thành công." : pathname === "/booking" ? "Đã gửi yêu cầu. Élora sẽ liên hệ xác nhận." : "Đã lưu thành công.";
    setToast({ message, kind: error ? "error" : "success" });
    const url = new URL(window.location.href); url.searchParams.delete("error"); url.searchParams.delete("success");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, [params, pathname]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.kind === "error" ? 8000 : 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);
  if (!toast) return null;
  return <div className={`app-toast is-${toast.kind}`} role={toast.kind === "error" ? "alert" : "status"}><span className="app-toast-icon">{toast.kind === "error" ? <CircleAlert size={19}/> : <CheckCircle2 size={19}/>}</span><div><strong>{toast.kind === "error" ? "Chưa thể hoàn tất" : "Thành công"}</strong><p>{toast.message}</p></div><button type="button" aria-label="Đóng thông báo" onClick={() => setToast(null)}><X size={17}/></button></div>;
}
