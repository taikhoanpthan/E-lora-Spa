import Link from "next/link";
import { textStyle, type Typography } from "@/lib/typography";
import { MapPin, Phone, Mail, ExternalLink } from "lucide-react";

export function ContactSection({ address, phone, email, typography }: { address: string; phone: string; email: string; typography?: Typography }) {
  const mapQuery = encodeURIComponent(address);
  const phoneLink = phone.replace(/[^+\d]/g, "");
  return <section className="contact-section" id="connect"><div className="contact-inner"><div className="contact-copy"><p className="home-kicker">GHÉ THĂM ELORA</p><h2>Chúng tôi luôn<br/>ở đây chào đón bạn.</h2><p>Hãy liên hệ với Elora để được hỗ trợ và sắp xếp thời gian chăm sóc phù hợp.</p><div className="contact-details">{address && <div><MapPin size={20} aria-hidden="true"/><span><strong>Địa chỉ</strong><span style={textStyle(typography, "contact_address")}>{address}</span></span></div>}{phone && <div><Phone size={20} aria-hidden="true"/><span><strong>Điện thoại</strong><a href={`tel:${phoneLink}`}><span style={textStyle(typography, "contact_phone")}>{phone}</span></a></span></div>}{email && <div><Mail size={20} aria-hidden="true"/><span><strong>Email</strong><a href={`mailto:${email}`}><span style={textStyle(typography, "contact_email")}>{email}</span></a></span></div>}</div><div className="contact-actions"><Link className="home-button home-button-dark" href="/booking">Đặt lịch tại Elora</Link>{address && <a className="contact-map-link" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer">Mở Google Maps <ExternalLink size={16}/></a>}</div></div>{address && <div className="contact-map"><iframe title={`Bản đồ Google: ${address}`} src={`https://maps.google.com/maps?q=${mapQuery}&z=16&output=embed`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>}</div></section>;
}

