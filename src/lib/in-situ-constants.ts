// World / layout
export const WORLD = { w: 1600, h: 900 } as const;
export const SEAM_Y = 720;

// Colors for the wall and floor
export const WALL_COLORS = {
  top: "#f8f7f6",
  bottom: "#f2f0ed",
} as const;

export const FLOOR_COLORS = {
  top: "#d2d0cc",
  bottom: "#bdbab6",
} as const;

// Default image paths for the artwork and chair
export const DEFAULT_ARTWORK_SRC = "/assets/images/testArtwork.webp";

// Anchor points for the artwork and chair, in world units
export interface ArtworkAnchors {
  cx: number;
  w: number;
  h: number;
  bottomGap: number;
}

export interface ChairAnchors {
  cx: number;
  w: number;
  h: number;
  floorOffset: number;
}

export const REF_ART_CM = { w: 96, h: 80 } as const;
export const REF_ART_WORLD = { w: 414, h: 345 } as const;
export const CM_TO_WORLD = REF_ART_WORLD.w / REF_ART_CM.w;

/** Gallery hang: centre of the painting, measured up from the floor. */
export const ART_CENTER_HEIGHT_CM = 145;
/** Large works sit this far above the floor instead of forcing a 145 cm centre. */
export const MIN_ART_FLOOR_GAP_CM = 30;
/** Clear space between the outer frame edge and the chair. */
export const CHAIR_GAP_FROM_ART_CM = 25;
/** How far the chair feet sit in front of the wall, on the floor plane. */
export const CHAIR_FLOOR_OFFSET_CM = 12;
/** Empty wall beside the frame and chair on wide screens. */
export const SCENE_SIDE_MARGIN_CM = 48;
/**
 * On narrow screens the outer chair (or frame) sits this far from the viewport
 * edge, instead of keeping the full centimetre margin.
 */
export const SCENE_EDGE_GUTTER_PX = 16;
/** Viewports this wide or narrower use only the screen-edge gutter. */
export const SCENE_TIGHT_WIDTH_PX = 640;
/** Viewports this wide or wider keep the full centimetre side margin. */
export const SCENE_COMFORT_WIDTH_PX = 1200;
/** Wall visible above the top of the frame. */
export const SCENE_HEADROOM_CM = 40;
/** Floor visible below the wall line. */
export const SCENE_FLOOR_VISIBLE_CM = 50;

export const FRAME_WIDTH_DEFAULT_CM = 2;
export const MAX_DEVICE_PIXEL_RATIO = 2;

/** In situ is withheld when the artwork is taller or wider than this. 8 m. */
export const MAX_ART_HEIGHT_CM = 800;
export const MAX_ART_WIDTH_CM = 800;

export const DEFAULT_DIMENSIONS_CM = {
  widthCm: REF_ART_CM.w,
  heightCm: REF_ART_CM.h,
} as const;

export interface WallColors {
  top: string;
  bottom: string;
}

export interface FloorColors {
  top: string;
  bottom: string;
}

export type FloorTextureId = "none" | "wood-planks" | "polished-concrete";
export type FrameStyleId = "none" | "gold-classic" | "black-modern" | "white" | "light-oak";
