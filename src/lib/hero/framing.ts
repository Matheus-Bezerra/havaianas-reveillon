import { MathUtils } from "three";
import type { HeroSide } from "@/data/hero";

export const FIELD_OF_VIEW = 28;

const WIDE_ASPECT = 1;
const FRAMES = {
  wide: { height: 5.2, width: 1.95, offset: 0.26 },
  tall: { height: 6, width: 2.2, offset: 0.6 },
} as const;

const TURNS = {
  before: [0.14, Math.PI - 0.22, 0.3],
  after: [-0.2, -0.3, -0.26],
} as const satisfies Record<HeroSide, readonly [number, number, number]>;

export type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number };

const slope = 2 * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));

function frameFor(aspect: number) {
  return aspect >= WIDE_ASPECT ? FRAMES.wide : FRAMES.tall;
}

export function cameraDistance(aspect: number): number {
  const frame = frameFor(aspect);
  return Math.max(frame.height, frame.width / aspect) / slope;
}

export function restingPose(side: HeroSide, aspect: number): Pose {
  const [rx, ry, rz] = TURNS[side];
  return { x: 0, y: frameFor(aspect).offset, z: 0, rx, ry, rz };
}
