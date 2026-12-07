"use client";

import { useEffect } from "react";
import type { RefObject } from "react";

export function useResizeRender(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  render: () => void,
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId: number | null = null;
    const schedule = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        render();
        rafId = null;
      });
    };

    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [canvasRef, render]);
}
