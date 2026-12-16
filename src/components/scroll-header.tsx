"use client";

import { useEffect, useState, type ReactNode } from "react";

export function ScrollHeader({ children, className }: { children: ReactNode; className: string }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return <header className={`${className} scroll-header${scrolled ? " is-scrolled" : ""}`}>{children}</header>;
}
