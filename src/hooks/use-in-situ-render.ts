"use client";

import { useCallback } from "react";
import type { RefObject } from "react";
import type { DimensionsCm } from "@/lib/utils";
import {
  MAX_DEVICE_PIXEL_RATIO,
  WALL_COLORS,
  type WallColors,
  type FloorColors,
  type FloorTextureId,
  type FrameStyleId,
} from "@/lib/in-situ-constants";
import { getChairById } from "@/lib/in-situ-chairs";
import { computeSceneLayout } from "@/lib/in-situ-layout";
import { createNoiseTexture } from "@/lib/in-situ-patterns";
import {
  drawBackground,
  drawArtworkFromAnchors,
  drawChairFromAnchors,
  drawDebugOverlay,
} from "@/lib/in-situ-drawing";

export interface UseInSituRenderParams {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  noiseRef: RefObject<HTMLCanvasElement | null>;
  artImageRef: RefObject<HTMLImageElement | null>;
  chairImageRef: RefObject<HTMLImageElement | null>;
  floorPatternCanvas: HTMLCanvasElement | null;
  framePatternCanvas: HTMLCanvasElement | null;
  showDebug: boolean;
  dimensionsCm: DimensionsCm | null;
  wallColors: WallColors | null;
  floorColors: FloorColors | null;
  floorTexture: FloorTextureId;
  frameStyle: FrameStyleId;
  frameWidthCm: number;
  chairId: string | null;
}

export function useInSituRender(params: UseInSituRenderParams): () => void {
  const {
    canvasRef,
    noiseRef,
    artImageRef,
    chairImageRef,
    floorPatternCanvas,
    framePatternCanvas,
    showDebug,
    dimensionsCm,
    wallColors,
    floorColors,
    floorTexture,
    frameStyle,
    frameWidthCm,
    chairId,
  } = params;

  return useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!noiseRef.current) noiseRef.current = createNoiseTexture(256);

    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
    const viewW = canvas.clientWidth;
    const viewH = canvas.clientHeight;
    if (viewW <= 0 || viewH <= 0) return;

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);

    const chair = getChairById(chairId);
    const effectiveFrameWidthCm =
      frameStyle === "none" ? 0 : frameStyle === "black-modern" ? 1.5 : frameWidthCm;
    const scene = computeSceneLayout({
      viewW,
      viewH,
      dimensionsCm,
      frameWidthCm: effectiveFrameWidthCm,
      chair,
    });

    const effectiveWall = wallColors ?? WALL_COLORS;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = effectiveWall.top;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(
      dpr * scene.zoom, 0, 0, dpr * scene.zoom,
      dpr * scene.worldOffX,
      dpr * scene.worldOffY,
    );

    drawBackground(
      ctx,
      noiseRef.current,
      scene.visibleRect,
      scene.art.cx,
      scene.seamY,
      wallColors,
      floorColors,
      floorTexture,
      floorPatternCanvas,
    );
    drawArtworkFromAnchors(
      ctx,
      scene.art,
      scene.seamY,
      artImageRef.current,
      frameStyle,
      scene.frameWidthWorld,
      framePatternCanvas,
    );
    if (scene.chair && chair) {
      drawChairFromAnchors(
        ctx,
        scene.chair,
        scene.seamY,
        chairImageRef.current,
        chair.crop,
      );
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawDebugOverlay(
      ctx,
      viewW,
      viewH,
      scene.zoom,
      scene.art,
      scene.chair,
      showDebug,
      dimensionsCm,
      scene.seamY,
    );
  }, [
    canvasRef,
    noiseRef,
    artImageRef,
    chairImageRef,
    showDebug,
    dimensionsCm,
    wallColors,
    floorColors,
    floorTexture,
    frameStyle,
    frameWidthCm,
    floorPatternCanvas,
    framePatternCanvas,
    chairId,
  ]);
}
