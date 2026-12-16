"use client";
import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

type Slide = { url: string; alt: string; preview?: boolean };
export function HeroSlideshow({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  useEffect(() => {
    if (slides.length < 2 || paused || interacting || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive(index => (index + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [slides.length, paused, interacting]);
  const current = Math.min(active, Math.max(slides.length - 1, 0));
  return <section className="home-hero hero-slideshow" aria-label="Giới thiệu Elora" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocus={() => setInteracting(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
    <div className="hero-slides" aria-hidden="true">{slides.map((slide,index) => <div className={`hero-slide${index === current ? " is-active" : ""}`} key={slide.url}><img src={slide.url} alt="" /></div>)}</div>
    <div className="hero-shade" aria-hidden="true" />{children}
    {slides.length > 1 && <div className="hero-controls" aria-label="Điều khiển banner"><button type="button" onClick={() => setActive((current - 1 + slides.length) % slides.length)} aria-label="Ảnh trước"><ChevronLeft size={20}/></button><span aria-live="polite">{current + 1} <span aria-hidden="true">/</span> {slides.length}</span><button type="button" onClick={() => setActive((current + 1) % slides.length)} aria-label="Ảnh tiếp theo"><ChevronRight size={20}/></button><button type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? "Tiếp tục chuyển ảnh" : "Dừng chuyển ảnh"}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button></div>}
    {slides[current]?.preview && <span className="hero-preview-label">Ảnh minh họa</span>}
  </section>;
}
