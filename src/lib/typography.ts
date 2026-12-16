import type { CSSProperties } from "react";
export const typographyKeys = ["hero_title", "hero_description", "about_title", "about_description", "why_choose", "recruitment", "contact_phone", "contact_email", "contact_address", "footer_text"] as const;
export type TypographyKey = typeof typographyKeys[number];
export type TextStyle = { font: "default" | "arial" | "tahoma" | "verdana"; size: "default" | "small" | "large" | "larger"; bold: boolean; italic: boolean };
export type Typography = Partial<Record<TypographyKey, TextStyle>>;
const fonts: Record<TextStyle["font"], string | undefined> = { default: undefined, arial: "Arial, Helvetica, sans-serif", tahoma: "Tahoma, sans-serif", verdana: "Verdana, sans-serif" };
const sizes: Record<TextStyle["size"], string | undefined> = { default: undefined, small: "0.85em", large: "1.15em", larger: "1.3em" };
export function textStyle(settings: Typography | null | undefined, key: TypographyKey): CSSProperties {
  const style = settings?.[key];
  if (!style || typeof style !== "object") return {};
  return { fontFamily: Object.hasOwn(fonts, style.font) ? fonts[style.font] : undefined, fontSize: Object.hasOwn(sizes, style.size) ? sizes[style.size] : undefined, fontWeight: style.bold === true ? 700 : undefined, fontStyle: style.italic === true ? "italic" : undefined };
}
