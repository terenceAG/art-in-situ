import type { DimensionsCm } from "@/lib/utils";
import { MAX_ART_HEIGHT_CM, MAX_ART_WIDTH_CM } from "./in-situ-constants";

export const IN_SITU_UNAVAILABLE_TITLE = "In situ unavailable";

function centimetresToMetreLabel(cm: number): string {
  const metres = cm / 100;
  return Number.isInteger(metres) ? String(metres) : metres.toFixed(2);
}

/** Height × width, matching the artwork dimension convention. */
export function inSituUnavailableReason(): string {
  const heightM = centimetresToMetreLabel(MAX_ART_HEIGHT_CM);
  const widthM = centimetresToMetreLabel(MAX_ART_WIDTH_CM);
  return `This artwork is larger than ${heightM} m × ${widthM} m.`;
}

/**
 * Missing dimensions stay available: the preview falls back to its default size.
 * Exactly 8 m × 8 m is still shown. Either side past that is not.
 */
export function isInSituAvailable(
  dimensions: DimensionsCm | null | undefined,
): boolean {
  if (!dimensions) return true;
  return (
    dimensions.heightCm <= MAX_ART_HEIGHT_CM &&
    dimensions.widthCm <= MAX_ART_WIDTH_CM
  );
}
