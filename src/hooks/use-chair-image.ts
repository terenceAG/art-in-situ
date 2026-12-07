"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { loadImage } from "@/lib/in-situ-utils";
import { getChairById } from "@/lib/in-situ-chairs";

export function useChairImage(
  chairId: string | null | undefined,
  chairImageRef: RefObject<HTMLImageElement | null>,
  onLoaded: () => void,
) {
  useEffect(() => {
    let cancelled = false;
    const chair = getChairById(chairId);
    if (!chair) {
      chairImageRef.current = null;
      onLoaded();
      return;
    }
    loadImage(chair.src).then((img) => {
      if (cancelled) return;
      chairImageRef.current = img;
      onLoaded();
    });
    return () => {
      cancelled = true;
    };
  }, [chairId, chairImageRef, onLoaded]);
}
