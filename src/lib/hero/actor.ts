import { MathUtils } from "three";
import { restingPose, type Pose } from "./framing";

export type Actor = {
  pose: Pose;
  aspect: number;
  turn: number;
  lift: number;
  twist: number;
  bend: number;
};

const SPINS = { x: 1, y: 2 } as const;
const AIR = { y: 0.95, z: 0.7 } as const;
const TURN = Math.PI * 2;
const { lerp } = MathUtils;

export function createActor(aspect = 1): Actor {
  return { pose: restingPose("before", aspect), aspect, turn: 0, lift: 0, twist: 0, bend: 0 };
}

export function turnedPose(actor: Actor): Pose {
  const { pose, aspect, turn, lift } = actor;
  if (turn === 0 && lift === 0) return pose;
  const goal = restingPose("after", aspect);
  return {
    x: pose.x,
    y: lerp(pose.y, goal.y, turn) + lift * AIR.y,
    z: pose.z + lift * AIR.z,
    rx: lerp(pose.rx, goal.rx + TURN * SPINS.x, turn),
    ry: lerp(pose.ry, goal.ry + TURN * SPINS.y, turn),
    rz: lerp(pose.rz, goal.rz, turn),
  };
}
