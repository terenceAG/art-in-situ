import { describe, expect, it } from "vitest";
import { parseDimensionsString } from "./utils";

describe("parseDimensionsString", () => {
  it("reads height then width", () => {
    expect(parseDimensionsString("80 × 96 cm")).toEqual({ heightCm: 80, widthCm: 96 });
  });

  it("accepts x, X, and the multiplication sign", () => {
    expect(parseDimensionsString("80 x 96 cm")).toEqual({ heightCm: 80, widthCm: 96 });
    expect(parseDimensionsString("80 X 96 cm")).toEqual({ heightCm: 80, widthCm: 96 });
    expect(parseDimensionsString("80×96 cm")).toEqual({ heightCm: 80, widthCm: 96 });
  });

  it("accepts decimals", () => {
    expect(parseDimensionsString("80.5 × 96.25 cm")).toEqual({
      heightCm: 80.5,
      widthCm: 96.25,
    });
  });

  it("rejects missing units, empty input, and non-positive numbers", () => {
    expect(parseDimensionsString(undefined)).toBeNull();
    expect(parseDimensionsString("")).toBeNull();
    expect(parseDimensionsString("80 by 96 cm")).toBeNull();
    expect(parseDimensionsString("80 × 96")).toBeNull();
    expect(parseDimensionsString("0 × 96 cm")).toBeNull();
    expect(parseDimensionsString("-10 × 96 cm")).toBeNull();
  });
});
