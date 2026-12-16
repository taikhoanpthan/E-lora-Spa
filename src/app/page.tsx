import Link from "next/link";
import { textStyle } from "@/lib/typography";
import { ArrowUpRight, MapPin, Phone, Mail, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { IntroSlideshow } from "@/components/intro-slideshow";
import { getWebsiteMedia } from "@/lib/website-media";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { getContactDefaults, getSiteContent } from "@/lib/site-content";
import { ScrollHeader } from "@/components/scroll-header";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { ServiceCardImage } from "@/components/service-card-image";
import { getFeaturedServices } from "@/lib/featured-services";
import { ContactSection } from "@/components/contact-section";
import { Testimonials } from "@/components/testimonials";

export const dynamic = "force-dynamic";

async function availablePreviewSlides(slides: { url: string; alt: string }[]) {
  const checked = await Promise.all(
    slides.map(async (slide) => {
      try {
        const response = await fetch(slide.url, {
          method: "HEAD",
          cache: "no-store",
          signal: AbortSignal.timeout(4000),
        });
        return response.ok ? slide : null;
      } catch {
        return null;
      }
    }),
  );
  return checked.filter(
    (slide): slide is { url: string; alt: string } => slide !== null,
  );
}

export default async function HomePage() {
  const [media, { content, reviews }, featured] = await Promise.all([
    getWebsiteMedia(),
    getSiteContent(),
    getFeaturedServices(),
  ]);
  const defaults = getContactDefaults();
  const contactAddress = content?.contact_address || defaults.address;
  const contactPhone = content?.contact_phone || defaults.phone;
  const contactEmail = content?.contact_email || "";
  const preview =
    process.env.NODE_ENV === "development" &&
    process.env.ELORA_PREVIEW_IMAGES === "true";
  const savedHero = [
    media.home_hero,
    media.home_hero_2,
    media.home_hero_3,
  ].filter((slide): slide is { url: string; alt: string } => Boolean(slide));
  const savedIntro = [
    media.home_intro,
    media.home_intro_2,
    media.home_intro_3,
  ].filter((slide): slide is { url: string; alt: string } => Boolean(slide));
  const [checkedHero, checkedIntro] = preview
    ? await Promise.all([
        availablePreviewSlides(savedHero),
        availablePreviewSlides(savedIntro),
      ])
    : [savedHero, savedIntro];
  const heroSlides: { url: string; alt: string; preview?: boolean }[] =
    checkedHero;
  if (!heroSlides.length && preview)
    heroSlides.push(
      {
        url: "/preview/spa-reception.webp",
        alt: "Ảnh minh họa không gian spa",
        preview: true,
      },
      {
        url: "/preview/spa-treatment.webp",
        alt: "Ảnh minh họa phòng chăm sóc",
        preview: true,
      },
    );
  const slides = checkedIntro;
  const introPreview = !slides.length && preview;
  if (introPreview)
    slides.push(
      {
        url: "/preview/spa-treatment.webp",
        alt: "Ảnh minh họa phòng chăm sóc",
      },
      {
        url: "/preview/spa-reception.webp",
        alt: "Ảnh minh họa không gian spa",
      },
    );
  return (
    <main className="home-page">
      <RevealOnScroll />
      <ScrollHeader className="home-header home-header-overlay">
        <nav className="home-nav home-nav-left" aria-label="Điều hướng chính">
          <Link href="/">Trang chủ</Link>
          <Link href="#about">Giới thiệu</Link>
          <Link href="/services">Dịch vụ</Link>
        </nav>
        <Link className="brand" href="/" aria-label="Elora - Trang chủ">
          <BrandLogo />
        </Link>
        <nav className="home-nav home-nav-right" aria-label="Thông tin">
          <Link href="/careers">Tuyển dụng</Link>
          <Link href="#connect">Liên hệ</Link>
        </nav>
        <Link className="home-header-link" href="/booking">
          Đặt lịch
        </Link>
        <details className="home-mobile-menu">
          <summary aria-label="Mở menu">☰</summary>
          <nav aria-label="Điều hướng di động">
            <Link href="/">Trang chủ</Link>
            <Link href="#about">Giới thiệu</Link>
            <Link href="/services">Dịch vụ</Link>
            <Link href="/booking">Đặt lịch</Link>
            <Link href="/careers">Tuyển dụng</Link>
            <Link href="#connect">Liên hệ</Link>
          </nav>
        </details>
      </ScrollHeader>
      <HeroSlideshow slides={heroSlides}>
        <div className="home-hero-content">
          <p className="home-kicker">ELORA SPA - Nails - Hair</p>
          <h1>
            <span style={textStyle(content?.typography, "hero_title")}>{content?.hero_title || "Gác lại những vội vàng, dành thời gian cho mình."}</span>
          </h1>
          <p>
            <span style={textStyle(content?.typography, "hero_description")}>{content?.hero_description || "Một khoảng lặng dịu dàng để cơ thể nghỉ ngơi và tâm trí được nuôi dưỡng."}</span>
          </p>
          <div className="hero-actions">
            <Link className="home-button" href="/booking">
              Đặt lịch tại Elora
            </Link>
            <Link className="hero-secondary" href="/services">
              Khám phá dịch vụ
            </Link>
          </div>
        </div>
        <span className="home-hero-caption">
          CHĂM SÓC BẢN THÂN · NUÔI DƯỠNG VẺ ĐẸP
        </span>
      </HeroSlideshow>
      <section
        className="home-services home-services-featured"
        id="services"
        data-reveal
      >
        <p className="home-kicker">CHĂM SÓC THEO CÁCH CỦA BẠN</p>
        <h2>Dành riêng một khoảng thời gian cho mình</h2>
        <div className="home-rule" />
        <p>
          Mỗi hành trình chăm sóc là một lời nhắc nhẹ nhàng để bạn trở về với sự
          cân bằng. Khám phá những trải nghiệm được lựa chọn dành riêng cho bạn.
        </p>
        {featured.length > 0 && (
          <div className="featured-grid">
            {featured.map((service) => (
              <Link href={`/services/${service.id}`} key={service.id} className="featured-item">
                <ServiceCardImage urls={service.images} name={service.name} decorative />
                <span>{service.name}</span>
              </Link>
            ))}
          </div>
        )}
        <Link className="home-button home-button-dark" href="/services">
          Khám phá dịch vụ
        </Link>
      </section>
      <section className="home-about container" id="about">
        <div className="home-about-image" id="experience" data-reveal>
          <IntroSlideshow slides={slides} />
          {introPreview && (
            <span className="intro-preview-label">Ảnh minh họa</span>
          )}
        </div>
        <div className="home-about-copy" data-reveal>
          <p className="home-kicker">MỘT KHOẢNG NGHỈ DÀNH CHO BẠN</p>
          <h2><span style={textStyle(content?.typography, "about_title")}>{content?.about_title || "Chạm vào sự bình yên"}</span></h2>
          <p>
            <span style={textStyle(content?.typography, "about_description")}>{content?.about_description || "Elora mong được đón bạn trong một không gian ấm áp, nơi từng khoảnh khắc đều được chăm chút bằng sự tận tâm."}</span>
          </p>
          <Link className="home-text-link" href="/services">
            KHÁM PHÁ ELORA <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
      {content?.why_choose && (
        <section className="why-elora" data-reveal>
          <div className="why-elora-image">
            <IntroSlideshow slides={slides} />
            {introPreview && (
              <span className="intro-preview-label">Ảnh minh họa</span>
            )}
          </div>
          <div className="why-elora-copy">
            <p className="home-kicker">ELORA SPA</p>
            <h2>Tại sao chọn Elora</h2>
            <div className="why-divider" />
            <p className="preserve-lines"><span style={textStyle(content.typography, "why_choose")}>{content.why_choose}</span></p>
            <Link href="/booking" className="home-button">
              Gửi yêu cầu đặt lịch
            </Link>
          </div>
        </section>
      )}
      <Testimonials reviews={reviews} />
      <ContactSection
        address={contactAddress}
        phone={contactPhone}
        email={contactEmail}
        typography={content?.typography}
      />
      <footer className="home-footer elora-footer">
        <div className="elora-footer-main">
          <div className="elora-footer-brand"><Link href="/" className="brand" aria-label="Elora - Trang chủ"><BrandLogo /></Link><p className="elora-footer-caption">HAIR · NAILS · SPA</p><p className="preserve-lines"><span style={textStyle(content?.typography, "footer_text")}>{content?.footer_text || "Một khoảng dừng nhẹ nhàng dành riêng cho bạn."}</span></p><Link href="/booking" className="elora-footer-cta">Đặt lịch tại Élora <ArrowUpRight size={16}/></Link></div>
          <div className="elora-footer-links"><h2>KHÁM PHÁ</h2><Link href="/">Trang chủ</Link><Link href="/#about">Giới thiệu</Link><Link href="/services">Dịch vụ</Link><Link href="/careers">Tuyển dụng</Link></div>
          <div className="elora-footer-contact"><h2>LIÊN HỆ VỚI ÉLORA</h2>{contactAddress && <p><MapPin size={17}/><span style={textStyle(content?.typography, "contact_address")}>{contactAddress}</span></p>}{contactPhone && <p><Phone size={17}/><a href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}><span style={textStyle(content?.typography, "contact_phone")}>{contactPhone}</span></a></p>}{contactEmail && <p><Mail size={17}/><a href={`mailto:${contactEmail}`}><span style={textStyle(content?.typography, "contact_email")}>{contactEmail}</span></a></p>}<Link href="/#connect" className="elora-footer-contact-link">Thông tin liên hệ <ArrowRight size={15}/></Link></div>
        </div><div className="elora-footer-bottom"><span>© {new Date().getFullYear()} ÉLORA HAIR · NAILS · SPA</span><span>Chăm chút cho từng khoảnh khắc của bạn.</span></div>
      </footer>
      <div className="floating-contact" aria-label="Liên hệ nhanh">
        {contactPhone && (
          <a
            href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
            aria-label={`Gọi ${contactPhone}`}
          >
            Gọi
          </a>
        )}
        {contactEmail && (
          <a
            href={`mailto:${contactEmail}`}
            aria-label={`Gửi email tới ${contactEmail}`}
          >
            Email
          </a>
        )}
        <Link href="/booking">Đặt lịch</Link>
      </div>
    </main>
  );
}





