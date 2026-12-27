import { SLIPPER_SCAN } from "@/data/slipper-scan";

export const FOOT_RATIO = 0.4;
export const BURIED = 0.2;
export const POST = 0.42;
export const LEAN = 5;
export const REST_TILT = -7;
export const SIDES = [-1, 1] as const;

const { width, height, outline } = SLIPPER_SCAN;

function silhouette(limit: number, mirrored: boolean): string {
  const rows = outline.filter(([y]) => y / height <= limit);
  const point = (x: number, y: number) => {
    const share = (x / width) * 100;
    return `${(mirrored ? 100 - share : share).toFixed(1)}% ${((y / height) * 100).toFixed(1)}%`;
  };
  return `polygon(${[
    ...rows.map(([y, left]) => point(left, y)),
    ...rows.toReversed().map(([y, , right]) => point(right, y)),
  ].join(",")})`;
}

export const SOLE_SHAPES = [silhouette(1, false), silhouette(1, true)] as const;
export const SHADOW_SHAPES = [silhouette(1 - BURIED, false), silhouette(1 - BURIED, true)] as const;

export function planted(side: number, size: number) {
  return { x: side * POST * size, y: (BURIED - 0.5) * size, rotation: side * LEAN };
}
