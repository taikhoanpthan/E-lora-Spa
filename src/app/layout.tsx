import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: { default: "Elora Spa", template: "%s | Elora Spa" }, description: "Chăm sóc sắc đẹp và đặt lịch trực tuyến.", robots: { index: true, follow: true } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="vi"><body>{children}</body></html>; }
