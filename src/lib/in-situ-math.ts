export function rand(seed: number): number {
  seed ^= seed << 13;
  seed ^= seed >> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
}

export function tiledNoise(x: number, y: number, periodX: number, periodY: number, seed: number): number {
  const xx = ((x % periodX) + periodX) % periodX;
  const yy = ((y % periodY) + periodY) % periodY;
  let n = (xx * 374761393 + yy * 668265263 + seed * 69069) | 0;
  n = (n ^ (n >> 13)) | 0;
  n = (n * 1274126177) | 0;
  n ^= n >> 16;
  return (n >>> 0) / 4294967296 - 0.5;
}

export function averageHueDegrees(a: number, b: number): number {
  const aRad = (a * Math.PI) / 180;
  const bRad = (b * Math.PI) / 180;
  const x = Math.cos(aRad) + Math.cos(bRad);
  const y = Math.sin(aRad) + Math.sin(bRad);
  if (x === 0 && y === 0) return a;
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return (deg + 360) % 360;
}
