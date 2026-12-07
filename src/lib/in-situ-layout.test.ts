import { describe, expect, it } from "vitest";
import { CHAIRS } from "./in-situ-chairs";
import {
  ART_CENTER_HEIGHT_CM,
  CHAIR_GAP_FROM_ART_CM,
  MIN_ART_FLOOR_GAP_CM,
  SCENE_EDGE_GUTTER_PX,
  SCENE_FLOOR_VISIBLE_CM,
  SCENE_SIDE_MARGIN_CM,
} from "./in-situ-constants";
import { cmToWorld, computeSceneLayout, worldToCm, type SceneLayout } from "./in-situ-layout";
import type { DimensionsCm } from "./utils";

const VIEWPORTS: [number, number][] = [
  [360, 740],
  [375, 667],
  [390, 844],
  [430, 932],
  [844, 390],
  [932, 430],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
];

const PRESETS: DimensionsCm[] = [
  { widthCm: 48, heightCm: 40 },
  { widthCm: 96, heightCm: 80 },
  { widthCm: 100, heightCm: 80 },
  { widthCm: 120, heightCm: 100 },
  { widthCm: 80, heightCm: 120 },
  { widthCm: 150, heightCm: 120 },
  { widthCm: 263, heightCm: 325 },
  { widthCm: 300, heightCm: 400 },
  { widthCm: 400, heightCm: 500 },
  { widthCm: 500, heightCm: 400 },
  { widthCm: 400, heightCm: 300 },
  { widthCm: 300, heightCm: 200 },
];

const FIT_EPSILON_PX = 1;

function screenPoint(layout: SceneLayout, x: number, y: number) {
  return {
    x: layout.worldOffX + x * layout.zoom,
    y: layout.worldOffY + y * layout.zoom,
  };
}

function expectContentFits(layout: SceneLayout, viewW: number, viewH: number) {
  const { x, y, w, h } = layout.contentRect;
  const corners = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ];
  for (const [wx, wy] of corners) {
    const point = screenPoint(layout, wx, wy);
    expect(point.x).toBeGreaterThanOrEqual(-FIT_EPSILON_PX);
    expect(point.x).toBeLessThanOrEqual(viewW + FIT_EPSILON_PX);
    expect(point.y).toBeGreaterThanOrEqual(-FIT_EPSILON_PX);
    expect(point.y).toBeLessThanOrEqual(viewH + FIT_EPSILON_PX);
  }
  const floor = screenPoint(layout, x, layout.seamY + cmToWorld(SCENE_FLOOR_VISIBLE_CM));
  expect(floor.y).toBeLessThanOrEqual(viewH + FIT_EPSILON_PX);
}

describe("computeSceneLayout", () => {
  it.each(CHAIRS.map((chair) => [chair.id, chair] as const))(
    "keeps %s at 90 cm and hangs every preset inside every viewport",
    (_id, chair) => {
      for (const view of VIEWPORTS) {
        for (const dimensionsCm of PRESETS) {
          const [viewW, viewH] = view;
          const layout = computeSceneLayout({
            viewW,
            viewH,
            dimensionsCm,
            frameWidthCm: 2,
            chair,
          });

          expect(layout.chair).not.toBeNull();
          expect(worldToCm(layout.chair!.h)).toBeCloseTo(chair.heightCm, 5);

          const bottomCm = worldToCm(layout.art.bottomGap);
          const centerCm = bottomCm + dimensionsCm.heightCm / 2;
          if (ART_CENTER_HEIGHT_CM - dimensionsCm.heightCm / 2 >= MIN_ART_FLOOR_GAP_CM) {
            expect(centerCm).toBeCloseTo(ART_CENTER_HEIGHT_CM, 5);
          } else {
            expect(bottomCm).toBeCloseTo(MIN_ART_FLOOR_GAP_CM, 5);
          }

          const frame = {
            left: layout.art.cx - layout.art.w / 2 - layout.frameWidthWorld,
            right: layout.art.cx + layout.art.w / 2 + layout.frameWidthWorld,
            top: layout.seamY - layout.art.bottomGap - layout.art.h - layout.frameWidthWorld,
            bottom: layout.seamY - layout.art.bottomGap + layout.frameWidthWorld,
          };
          const chairBox = {
            left: layout.chair!.cx - layout.chair!.w / 2,
            right: layout.chair!.cx + layout.chair!.w / 2,
            top: layout.seamY + layout.chair!.floorOffset - layout.chair!.h,
            bottom: layout.seamY + layout.chair!.floorOffset,
          };
          const separated =
            frame.right <= chairBox.left ||
            chairBox.right <= frame.left ||
            frame.bottom <= chairBox.top ||
            chairBox.bottom <= frame.top;
          expect(separated).toBe(true);
          expect(worldToCm(chairBox.left - frame.right)).toBeCloseTo(CHAIR_GAP_FROM_ART_CM, 5);

          expectContentFits(layout, viewW, viewH);
          expect(screenPoint(layout, layout.art.cx, layout.seamY).x).toBeCloseTo(viewW / 2, 3);
          expect(layout.zoom).toBeGreaterThan(0);
          expect(Number.isFinite(layout.zoom)).toBe(true);
        }
      }
    },
  );

  it("pulls the chair up to the right edge on a narrow screen", () => {
    const viewW = 390;
    const viewH = 844;
    const layout = computeSceneLayout({
      viewW,
      viewH,
      dimensionsCm: { widthCm: 96, heightCm: 80 },
      frameWidthCm: 2,
      chair: CHAIRS[0],
    });
    const chairRight = layout.chair!.cx + layout.chair!.w / 2;
    const screenRight = screenPoint(layout, chairRight, layout.seamY).x;
    expect(screenPoint(layout, layout.art.cx, layout.seamY).x).toBeCloseTo(viewW / 2, 3);
    expect(viewW - screenRight).toBeCloseTo(SCENE_EDGE_GUTTER_PX, 1);
    expect(screenRight).toBeLessThanOrEqual(viewW);
    expectContentFits(layout, viewW, viewH);
  });

  it("keeps the wide-screen side margin", () => {
    const layout = computeSceneLayout({
      viewW: 1440,
      viewH: 900,
      dimensionsCm: { widthCm: 96, heightCm: 80 },
      frameWidthCm: 2,
      chair: CHAIRS[0],
    });
    const chairRight = layout.chair!.cx + layout.chair!.w / 2;
    const contentRight = layout.contentRect.x + layout.contentRect.w;
    expect(worldToCm(contentRight - chairRight)).toBeCloseTo(SCENE_SIDE_MARGIN_CM, 5);
    expectContentFits(layout, 1440, 900);
  });

  it("still fits the painting and the floor when the chair is hidden", () => {
    const layout = computeSceneLayout({
      viewW: 390,
      viewH: 844,
      dimensionsCm: { widthCm: 96, heightCm: 80 },
      frameWidthCm: 0,
      chair: null,
    });
    expect(layout.chair).toBeNull();
    expectContentFits(layout, 390, 844);
    expect(screenPoint(layout, layout.art.cx, layout.seamY).x).toBeCloseTo(195, 3);
    expect(worldToCm(layout.art.bottomGap) + 40).toBeCloseTo(ART_CENTER_HEIGHT_CM, 5);
  });

  it("changes zoom continuously across the old breakpoint widths", () => {
    const chair = CHAIRS[0];
    let previous = computeSceneLayout({
      viewW: 300,
      viewH: 900,
      dimensionsCm: { widthCm: 96, heightCm: 80 },
      frameWidthCm: 2,
      chair,
    }).zoom;

    for (let viewW = 301; viewW <= 1600; viewW += 1) {
      const zoom = computeSceneLayout({
        viewW,
        viewH: 900,
        dimensionsCm: { widthCm: 96, heightCm: 80 },
        frameWidthCm: 2,
        chair,
      }).zoom;
      const ratio = zoom / previous;
      expect(ratio).toBeGreaterThan(0.98);
      expect(ratio).toBeLessThan(1.02);
      previous = zoom;
    }
  });

  it("returns a safe layout for an empty viewport", () => {
    const layout = computeSceneLayout({
      viewW: 0,
      viewH: 0,
      dimensionsCm: null,
      frameWidthCm: 2,
      chair: null,
    });
    expect(layout.zoom).toBe(1);
    expect(Number.isFinite(layout.worldOffX)).toBe(true);
  });
});
