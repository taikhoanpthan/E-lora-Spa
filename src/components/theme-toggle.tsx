"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "dark"); }, []);
  function toggle() {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try { localStorage.setItem("elora-theme", next ? "dark" : "light"); } catch { /* Theme still works for this session. */ }
    setDark(next);
  }
  return <button type="button" className="theme-toggle" onClick={toggle} aria-label={dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"} title={dark ? "Giao diện sáng" : "Giao diện tối"}>{dark ? <Sun size={19}/> : <Moon size={19}/>}<span>{dark ? "Sáng" : "Tối"}</span></button>;
}
