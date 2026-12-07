"use client";

import { useRef } from "react";
import {
  FLOOR_COLORS,
  FRAME_WIDTH_DEFAULT_CM,
  DEFAULT_ARTWORK_SRC,
  type WallColors,
  type FloorColors,
  type FloorTextureId,
  type FrameStyleId,
} from "@/lib/in-situ-constants";
import { DEFAULT_CHAIR_ID } from "@/lib/in-situ-chairs";
import type { DimensionsCm } from "@/lib/utils";
import { makeFramePreviewLShape } from "@/lib/in-situ-patterns";
import {
  useFloorPatternCanvas,
  useFramePatternCanvas,
  useArtworkImage,
  useChairImage,
  useInSituRender,
  useResizeRender,
} from "@/hooks";

export type { WallColors, FloorColors };
export type { FloorTextureId, FrameStyleId };
export { makeFramePreviewLShape };

export interface InSituCanvasProps {
  showDebug?: boolean;
  artworkImageSrc?: string;
  dimensionsCm?: DimensionsCm | null;
  wallColors?: WallColors | null;
  floorColors?: FloorColors | null;
  floorTexture?: FloorTextureId;
  frameStyle?: FrameStyleId;
  frameWidthCm?: number;
  /** Registry id, or "none" to hide the chair. */
  chairId?: string | null;
}

export function InSituCanvas({
  showDebug = false,
  artworkImageSrc = DEFAULT_ARTWORK_SRC,
  dimensionsCm = null,
  wallColors = null,
  floorColors = null,
  floorTexture = "none",
  frameStyle = "none",
  frameWidthCm = FRAME_WIDTH_DEFAULT_CM,
  chairId = DEFAULT_CHAIR_ID,
}: InSituCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noiseRef = useRef<HTMLCanvasElement | null>(null);
  const artImageRef = useRef<HTMLImageElement | null>(null);
  const chairImageRef = useRef<HTMLImageElement | null>(null);

  const floorForWood = floorColors ?? FLOOR_COLORS;
  const floorPatternCanvas = useFloorPatternCanvas(
    floorTexture,
    floorForWood.top,
    floorForWood.bottom,
  );
  const framePatternCanvas = useFramePatternCanvas(frameStyle);

  const render = useInSituRender({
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
  });

  useArtworkImage(artworkImageSrc, artImageRef, render);
  useChairImage(chairId, chairImageRef, render);
  useResizeRender(canvasRef, render);

  return (
    <canvas
      ref={canvasRef}
      style={{ display: "block", width: "100%", height: "100%" }}
    />
  );
}
