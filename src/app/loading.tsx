import { BrandLogo } from "@/components/brand-logo";
export default function Loading() {
  return <main className="route-loading-simple" role="status" aria-live="polite"><div className="loading-simple-content"><span className="loading-simple-logo"><BrandLogo/></span><span className="loading-simple-line" aria-hidden="true"/><p>Đang tải...</p></div></main>;
}
