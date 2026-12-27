import { SLIPPER_SCAN } from "@/data/slipper-scan";

export const UNIT = 1 / 500;

const { width, height } = SLIPPER_SCAN;
const TOE_LENGTH = 330;
const TOE_LIFT = 26;
const HEEL_DEPTH = 56;
const TOE_DEPTH = 46;

export function toeLift(y: number): number {
  const reach = Math.max(0, 1 - y / TOE_LENGTH);
  return TOE_LIFT * reach * reach;
}

export function soleDepth(y: number): number {
  const t = Math.min(1, Math.max(0, y / height));
  return TOE_DEPTH + (HEEL_DEPTH - TOE_DEPTH) * t * t * (3 - 2 * t);
}

export function toWorld(x: number, y: number, z: number): [number, number, number] {
  return [(x - width / 2) * UNIT, (height / 2 - y) * UNIT, (z + toeLift(y)) * UNIT];
}

export function toUv(x: number, y: number): [number, number] {
  return [x / width, 1 - y / height];
}
