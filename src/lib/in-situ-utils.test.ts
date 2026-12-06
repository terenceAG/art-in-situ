import { describe, expect, it } from "vitest";
import { isAllowedImageSrc } from "./in-situ-utils";

const PAGE = "http://localhost:3000/artwork";

describe("isAllowedImageSrc", () => {
  it("allows same-origin paths, https, and blob URLs", () => {
    expect(isAllowedImageSrc("/assets/images/chair2.png", PAGE)).toBe(true);
    expect(isAllowedImageSrc("https://cdn.example.com/art.jpg", PAGE)).toBe(true);
    expect(isAllowedImageSrc("blob:http://localhost:3000/2f0c", PAGE)).toBe(true);
    expect(isAllowedImageSrc("http://localhost:3000/art.jpg", PAGE)).toBe(true);
  });

  it("rejects other schemes and cross-origin http", () => {
    expect(isAllowedImageSrc("javascript:alert(1)", PAGE)).toBe(false);
    expect(isAllowedImageSrc("data:image/png;base64,aaaa", PAGE)).toBe(false);
    expect(isAllowedImageSrc("http://evil.example/art.jpg", PAGE)).toBe(false);
    expect(isAllowedImageSrc("", PAGE)).toBe(false);
    expect(isAllowedImageSrc("not a url", "not a page")).toBe(false);
  });
});
