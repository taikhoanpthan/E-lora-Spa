"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";

type Review = { id: string; author_name: string; body: string };
function ReviewCard({ review }: { review: Review }) {
  const body = useRef<HTMLParagraphElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [truncated, setTruncated] = useState(false);
  useEffect(() => {
    const node = body.current;
    if (!node) return;
    const measure = () => setTruncated(node.scrollHeight > node.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(node); measure();
    return () => observer.disconnect();
  }, [review.body]);
  return <blockquote className="testimonial-card"><Quote className="testimonial-quote" size={30} aria-hidden="true"/><div className="testimonial-excerpt"><p ref={body}>{review.body}</p>{truncated && <button type="button" onClick={() => dialog.current?.showModal()}>Xem thêm <span className="sr-only">đánh giá của {review.author_name}</span></button>}</div><footer><span className="testimonial-avatar" aria-hidden="true">{Array.from(review.author_name.trim())[0]?.toLocaleUpperCase("vi-VN") || "•"}</span><span><strong>{review.author_name}</strong><small>Khách hàng Elora</small></span></footer><dialog className="testimonial-dialog" ref={dialog} aria-labelledby={titleId}><h3 id={titleId}>Đánh giá của {review.author_name}</h3><p>{review.body}</p><button type="button" onClick={() => dialog.current?.close()}>Đóng</button></dialog></blockquote>;
}
export function Testimonials({ reviews }: { reviews: Review[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: number) => { const node = rail.current; if (node) node.scrollBy({ left: direction * Math.min(node.clientWidth * .85, 410), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  if (!reviews.length) return null;
  return <section className="testimonials" aria-labelledby="testimonials-heading"><div className="testimonials-inner"><div className="testimonials-header"><div><p className="testimonials-eyebrow">TỪ NHỮNG VỊ KHÁCH CỦA ELORA</p><h2 id="testimonials-heading">Những lời nhắn<br/><em>chúng tôi trân quý.</em></h2><p>Mỗi chia sẻ là động lực để Elora chăm chút tốt hơn cho từng trải nghiệm.</p></div>{reviews.length > 1 && <div className="testimonials-controls"><button type="button" onClick={() => move(-1)} aria-label="Xem đánh giá trước"><ArrowLeft size={19}/></button><button type="button" onClick={() => move(1)} aria-label="Xem đánh giá tiếp theo"><ArrowRight size={19}/></button></div>}</div><div className="testimonials-rail" ref={rail} tabIndex={0} role="region" aria-label="Danh sách đánh giá khách hàng">{reviews.map(review => <ReviewCard key={review.id} review={review}/>)}</div></div></section>;
}
