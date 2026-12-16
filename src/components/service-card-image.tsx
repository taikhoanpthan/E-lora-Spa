"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";

export function ServiceCardImage({ urls, name, decorative = false }: { urls: string[]; name: string; decorative?: boolean }) {
  const [index, setIndex] = useState(0);
  const url = urls[index];
  return url ? <img src={url} alt={decorative ? "" : `Ảnh dịch vụ ${name}`} loading="lazy" onError={() => setIndex(current => current + 1)}/> : decorative ? null : <div className="services-image-placeholder" aria-label="Chưa có ảnh dịch vụ"><Sparkles size={28}/><span>ÉLORA SPA</span></div>;
}

