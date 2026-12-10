import Link from "next/link";
import { login } from "./actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main className="login-page"><div className="login-box"><Link href="/" className="text-link">← Về trang chủ</Link><p className="eyebrow">ELORA QUẢN TRỊ</p><h1>Đăng nhập</h1><p>Đăng nhập bằng tài khoản quản lý của bạn.</p>{error && <p className="form-error" role="alert">{error === "config" ? "Hệ thống chưa được kết nối với Supabase." : error === "permission" ? "Tài khoản chưa có quyền quản trị nội dung." : "Email hoặc mật khẩu không chính xác."}</p>}<form action={login} className="cms-form"><label>Email<input type="email" name="email" autoComplete="username" required /></label><label>Mật khẩu<input type="password" name="password" autoComplete="current-password" required /></label><button className="button" type="submit">Đăng nhập</button></form></div></main>;
}
