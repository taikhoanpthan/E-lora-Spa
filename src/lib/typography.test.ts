import { describe, expect, it } from "vitest";
import { textStyle, type Typography } from "./typography";

describe("website typography", () => {
  it("maps supported options to safe styles", () => {
    expect(textStyle({ hero_title: { font: "tahoma", size: "large", bold: true, italic: true } }, "hero_title")).toEqual({ fontFamily: "Tahoma, sans-serif", fontSize: "1.15em", fontWeight: 700, fontStyle: "italic" });
  });
  it("ignores unsupported values from stored data", () => {
    const data = { hero_title: { font: "invalid", size: "invalid", bold: "yes", italic: false } } as unknown as Typography;
    expect(textStyle(data, "hero_title")).toEqual({ fontFamily: undefined, fontSize: undefined, fontWeight: undefined, fontStyle: undefined });
  });
});
