import { describe, expect, it } from "vitest";
import {
  inSituUnavailableReason,
  isInSituAvailable,
} from "./in-situ-availability";

describe("isInSituAvailable", () => {
  it("allows a work at exactly 8 m on both sides", () => {
    expect(isInSituAvailable({ heightCm: 800, widthCm: 800 })).toBe(true);
  });

  it("blocks either side past 8 m", () => {
    expect(isInSituAvailable({ heightCm: 800.01, widthCm: 100 })).toBe(false);
    expect(isInSituAvailable({ heightCm: 100, widthCm: 800.01 })).toBe(false);
    expect(isInSituAvailable({ heightCm: 900, widthCm: 400 })).toBe(false);
    expect(isInSituAvailable({ heightCm: 200, widthCm: 900 })).toBe(false);
  });

  it("keeps ordinary and missing sizes available", () => {
    expect(isInSituAvailable({ heightCm: 80, widthCm: 96 })).toBe(true);
    expect(isInSituAvailable({ heightCm: 500, widthCm: 400 })).toBe(true);
    expect(isInSituAvailable(null)).toBe(true);
    expect(isInSituAvailable(undefined)).toBe(true);
  });

  it("states the limit as height × width in metres", () => {
    expect(inSituUnavailableReason()).toBe(
      "This artwork is larger than 8 m × 8 m.",
    );
  });
});
