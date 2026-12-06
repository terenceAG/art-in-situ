const ALLOWED_PROTOCOLS = new Set(["https:", "blob:"]);

/**
 * Same-origin (including root-relative paths), https, and blob URLs only.
 * Rejects javascript:, data:, and cross-origin http so the canvas stays untainted
 * and a caller cannot point the preview at an arbitrary scheme.
 */
export function isAllowedImageSrc(src: string, pageHref: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;

  let url: URL;
  let page: URL;
  try {
    page = new URL(pageHref);
    url = new URL(trimmed, pageHref);
  } catch {
    return false;
  }

  if (url.protocol === "blob:") return true;
  if (url.origin === page.origin && (url.protocol === "http:" || url.protocol === "https:")) {
    return true;
  }
  return ALLOWED_PROTOCOLS.has(url.protocol);
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !isAllowedImageSrc(src, window.location.href)) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
