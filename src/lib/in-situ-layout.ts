import type { DimensionsCm } from "@/lib/utils";
import type { ChairSpec } from "./in-situ-chairs";
import {
  ART_CENTER_HEIGHT_CM,
  CHAIR_FLOOR_OFFSET_CM,
  CHAIR_GAP_FROM_ART_CM,
  CM_TO_WORLD,
  DEFAULT_DIMENSIONS_CM,
  MIN_ART_FLOOR_GAP_CM,
  SCENE_COMFORT_WIDTH_PX,
  SCENE_EDGE_GUTTER_PX,
  SCENE_FLOOR_VISIBLE_CM,
  SCENE_HEADROOM_CM,
  SCENE_SIDE_MARGIN_CM,
  SCENE_TIGHT_WIDTH_PX,
  SEAM_Y,
  WORLD,
  type ArtworkAnchors,
  type ChairAnchors,
} from "./in-situ-constants";

export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SceneLayoutInput {
  viewW: number;
  viewH: number;
  dimensionsCm: DimensionsCm | null;
  frameWidthCm: number;
  chair: ChairSpec | null;
}

export interface SceneLayout {
  seamY: number;
  art: ArtworkAnchors;
  chair: ChairAnchors | null;
  frameWidthWorld: number;
  zoom: number;
  worldOffX: number;
  worldOffY: number;
  /** World area currently on screen, with a 1-unit bleed so fills cover the edges. */
  visibleRect: WorldRect;
  /** Art, frame, chair, headroom, the active side margin, and the minimum visible floor. */
  contentRect: WorldRect;
}

export function cmToWorld(cm: number): number {
  return cm * CM_TO_WORLD;
}

export function worldToCm(world: number): number {
  return world / CM_TO_WORLD;
}

/** 0 on narrow screens, 1 once the viewport is wide enough for the full side margin. */
export function sideMarginBlend(viewW: number): number {
  if (viewW <= SCENE_TIGHT_WIDTH_PX) return 0;
  if (viewW >= SCENE_COMFORT_WIDTH_PX) return 1;
  return (viewW - SCENE_TIGHT_WIDTH_PX) / (SCENE_COMFORT_WIDTH_PX - SCENE_TIGHT_WIDTH_PX);
}

export function dimensionsCmToWorldSize(d: DimensionsCm): { w: number; h: number } {
  return { w: cmToWorld(d.widthCm), h: cmToWorld(d.heightCm) };
}

function emptyLayout(viewW: number, viewH: number): SceneLayout {
  return {
    seamY: SEAM_Y,
    art: { cx: WORLD.w / 2, w: 0, h: 0, bottomGap: 0 },
    chair: null,
    frameWidthWorld: 0,
    zoom: 1,
    worldOffX: viewW / 2,
    worldOffY: viewH / 2,
    visibleRect: { x: 0, y: 0, w: 0, h: 0 },
    contentRect: { x: 0, y: 0, w: 0, h: 0 },
  };
}

export function computeSceneLayout(input: SceneLayoutInput): SceneLayout {
  const { viewW, viewH, chair } = input;
  if (!(viewW > 0) || !(viewH > 0)) return emptyLayout(viewW, viewH);

  const dims = input.dimensionsCm ?? DEFAULT_DIMENSIONS_CM;
  const { w: artW, h: artH } = dimensionsCmToWorldSize(dims);
  const bottomCm = Math.max(
    MIN_ART_FLOOR_GAP_CM,
    ART_CENTER_HEIGHT_CM - dims.heightCm / 2,
  );
  const frameWidthWorld = cmToWorld(Math.max(0, input.frameWidthCm));

  const artCx = WORLD.w / 2;
  const art: ArtworkAnchors = {
    cx: artCx,
    w: artW,
    h: artH,
    bottomGap: cmToWorld(bottomCm),
  };

  const artLeft = artCx - artW / 2;
  const artRight = artCx + artW / 2;
  const artBottom = SEAM_Y - art.bottomGap;
  const artTop = artBottom - artH;
  const frameLeft = artLeft - frameWidthWorld;
  const frameRight = artRight + frameWidthWorld;
  const frameTop = artTop - frameWidthWorld;

  let chairAnchors: ChairAnchors | null = null;
  let groupRight = frameRight;
  let lowestY = SEAM_Y;

  if (chair && chair.crop.h > 0 && chair.heightCm > 0) {
    const chairH = cmToWorld(chair.heightCm);
    const chairW = chairH * (chair.crop.w / chair.crop.h);
    const chairLeft = frameRight + cmToWorld(CHAIR_GAP_FROM_ART_CM);
    const floorOffset = cmToWorld(CHAIR_FLOOR_OFFSET_CM);
    chairAnchors = {
      cx: chairLeft + chairW / 2,
      w: chairW,
      h: chairH,
      floorOffset,
    };
    groupRight = chairLeft + chairW;
    lowestY = SEAM_Y + floorOffset;
  }

  const contentTop = frameTop - cmToWorld(SCENE_HEADROOM_CM);
  const contentBottom = Math.max(lowestY, SEAM_Y + cmToWorld(SCENE_FLOOR_VISIBLE_CM));
  const boxH = contentBottom - contentTop;
  // Keep the painting on the screen centre. The chair sits to the right, so the
  // zoom uses the wider of the two sides and the other side keeps matching room.
  // Narrow viewports drop the centimetre side margin and pull that wider side
  // up to a small screen-edge gutter, so the chair sits near the right edge.
  const blend = sideMarginBlend(viewW);
  const sideMarginWorld = cmToWorld(SCENE_SIDE_MARGIN_CM) * blend;
  const halfW =
    Math.max(artCx - frameLeft, groupRight - artCx) + sideMarginWorld;
  const gutterPx = Math.min(SCENE_EDGE_GUTTER_PX * (1 - blend), Math.max(0, viewW / 2 - 1));
  const zoomH = halfW > 0 ? (viewW / 2 - gutterPx) / halfW : 1;
  const zoom = Math.min(zoomH, viewH / boxH);
  const contentLeft = artCx - halfW;
  const contentRight = artCx + halfW;
  const boxW = contentRight - contentLeft;
  const contentCy = (contentTop + contentBottom) / 2;
  const worldOffX = viewW / 2 - artCx * zoom;
  const worldOffY = viewH / 2 - contentCy * zoom;

  const bleed = 1;
  const visibleRect: WorldRect = {
    x: (0 - worldOffX) / zoom - bleed,
    y: (0 - worldOffY) / zoom - bleed,
    w: viewW / zoom + bleed * 2,
    h: viewH / zoom + bleed * 2,
  };

  return {
    seamY: SEAM_Y,
    art,
    chair: chairAnchors,
    frameWidthWorld,
    zoom,
    worldOffX,
    worldOffY,
    visibleRect,
    contentRect: {
      x: contentLeft,
      y: contentTop,
      w: boxW,
      h: boxH,
    },
  };
}
