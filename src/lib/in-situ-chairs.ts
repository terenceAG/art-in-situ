export interface ChairCrop {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ChairSpec {
  id: string;
  label: string;
  src: string;
  heightCm: number;
  /** Opaque pixels inside the source PNG. Transparent padding is not drawn. */
  crop: ChairCrop;
}

export const CHAIR_HEIGHT_CM = 90;
export const NO_CHAIR_ID = "none";
export const DEFAULT_CHAIR_ID = "chair1";

/**
 * Crops are the opaque bounding boxes of the 1024×1024 PNGs
 * (alpha > 40). Height is the real chair height those pixels represent.
 */
export const CHAIRS: readonly ChairSpec[] = [
  {
    id: "chair1",
    label: "Chair 1",
    src: "/assets/images/chair1.png",
    heightCm: CHAIR_HEIGHT_CM,
    crop: { x: 244, y: 333, w: 483, h: 562 },
  },
  {
    id: "chair2",
    label: "Chair 2",
    src: "/assets/images/chair2.png",
    heightCm: CHAIR_HEIGHT_CM,
    crop: { x: 224, y: 324, w: 552, h: 583 },
  },
];

export function getChairById(id: string | null | undefined): ChairSpec | null {
  if (!id || id === NO_CHAIR_ID) return null;
  return CHAIRS.find((chair) => chair.id === id) ?? null;
}
