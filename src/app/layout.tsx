import type { Metadata } from "next";
import { Suspense } from "react";
import { ToastNotifications } from "@/components/toast-notifications";
import { ThemeToggle } from "@/components/theme-toggle";
import "./globals.css";
import "./polish.css";
import "./warm-theme.css";
import "./dark-theme.css";
import "./mobile.css";

export const metadata: Metadata = {
  title: { default: "Elora Spa", template: "%s | Elora Spa" },
  description: "Chăm sóc sắc đẹp và đặt lịch trực tuyến.",
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body><script dangerouslySetInnerHTML={{ __html: `try{document.documentElement.dataset.theme=localStorage.getItem("elora-theme")==="dark"?"dark":"light"}catch(e){}` }}/>{children}<Suspense fallback={null}><ToastNotifications/></Suspense><ThemeToggle/></body>
    </html>
  );
}



