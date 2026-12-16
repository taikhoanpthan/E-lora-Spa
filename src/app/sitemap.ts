import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/app-url";
export default function sitemap(): MetadataRoute.Sitemap { const base = getAppUrl(); return ["/", "/services", "/careers", "/booking"].map(path => ({ url: `${base}${path}`, lastModified: new Date() })); }
