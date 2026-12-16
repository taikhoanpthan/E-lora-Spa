"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";

type Image = { url: string; alt: string };
export function ServiceGallery({ images }: { images: Image[] }) {
  const [active, setActive] = useState(0);
  const selected = images[active] ?? images[0];
  return <div className="service-gallery-viewer"><div className="detail-image">{selected ? <img src={selected.url} alt={selected.alt}/> : <div className="detail-image-empty"><Sparkles size={30}/><span>ÉLORA SPA</span></div>}</div>{images.length > 1 && <div className="service-gallery-thumbnails" role="group" aria-label="Chọn ảnh dịch vụ">{images.map((image, index) => <button type="button" key={`${image.url}-${index}`} aria-label={`Xem ảnh ${index + 1}`} aria-pressed={index === active} onClick={() => setActive(index)}><img src={image.url} alt="" loading="lazy"/></button>)}</div>}</div>;
}
