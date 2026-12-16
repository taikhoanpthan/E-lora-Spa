import { afterEach, describe, expect, it, vi } from "vitest";
import { getAppUrl } from "./app-url";
afterEach(() => vi.unstubAllEnvs());
describe("public site URL", () => {
  it("uses the configured site URL without a trailing slash", () => { vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://elora.example/"); expect(getAppUrl()).toBe("https://elora.example"); });
  it("uses the deployment host when no public URL is configured", () => { vi.stubEnv("NEXT_PUBLIC_APP_URL", ""); vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", ""); vi.stubEnv("VERCEL_URL", "preview.vercel.app"); expect(getAppUrl()).toBe("https://preview.vercel.app"); });
  it("keeps localhost as the local fallback", () => { vi.stubEnv("NEXT_PUBLIC_APP_URL", ""); vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", ""); vi.stubEnv("VERCEL_URL", ""); expect(getAppUrl()).toBe("http://localhost:3000"); });
});
