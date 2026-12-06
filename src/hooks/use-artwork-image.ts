"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { loadImage } from "@/lib/in-situ-utils";
import { DEFAULT_ARTWORK_SRC } from "@/lib/in-situ-constants";

export function useArtworkImage(
  artworkImageSrc: string | undefined,
  artImageRef: RefObject<HTMLImageElement | null>,
  onLoaded: () => void,
) {
  useEffect(() => {
    let cancelled = false;
    const src = artworkImageSrc ?? DEFAULT_ARTWORK_SRC;
    loadImage(src).then((img) => {
      if (cancelled) return;
      artImageRef.current = img;
      onLoaded();
    });
    return () => {
      cancelled = true;
    };
  }, [artworkImageSrc, artImageRef, onLoaded]);
}
