"use client";
import { useEffect, useState } from "react";

type Slide = { url: string; alt: string };
export function IntroSlideshow({ slides }: { slides: Slide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (slides.length < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive(current => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);
  if (!slides.length) return <div className="intro-image" aria-label="Chưa có ảnh giới thiệu" />;
  return <div className="intro-image intro-slider" role="region" aria-roledescription="trình chiếu" aria-label="Hình ảnh giới thiệu spa" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
    {slides.map((slide, index) => <div key={slide.url} className={`intro-slide ${index === active ? "is-active" : ""}`} aria-hidden={index !== active}><img src={slide.url} alt={slide.alt || "Không gian spa"} /></div>)}
    {slides.length > 1 && <div className="slide-controls">{slides.map((slide, index) => <button key={slide.url} type="button" aria-label={`Xem ảnh ${index + 1}`} aria-pressed={index === active} onClick={() => setActive(index)}><span /></button>)}</div>}
  </div>;
}
