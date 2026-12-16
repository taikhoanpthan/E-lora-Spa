import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    experimental: { serverActions: { bodySizeLimit: "27mb" } },
    images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  };
}

