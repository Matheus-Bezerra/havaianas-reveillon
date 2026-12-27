import { gsap } from "@/lib/gsap";

const { clamp } = gsap.utils;
const PAUSE = 0.14;
const STRIDE = 0.8;
const TURN_SPAN = 0.24;
const REST_TILT = -7;
const LIFT = 0.09;

export type Foot = { shift: number; scale: number };

const smooth = (t: number) => t * t * (3 - 2 * t);

export function slideAt(progress: number, count: number): number {
  const position = clamp(0, 1, progress) * (count - 1);
  const index = Math.min(Math.floor(position), count - 2);
  const share = (position - index - PAUSE) / (1 - 2 * PAUSE);
  return index + clamp(0, 1, share);
}

function step(phase: number): Foot {
  const share = phase - Math.floor(phase);
  const swing = clamp(0, 1, share * 2);
  return { shift: smooth(swing) - share, scale: Math.sin(Math.PI * swing) * LIFT };
}

export function gait(travelled: number, length: number): readonly [Foot, Foot] {
  const stride = length * STRIDE;
  const phase = travelled / stride;
  const strength = clamp(0, 1, Math.abs(phase) * 1.5);
  const place = ({ shift, scale }: Foot): Foot => ({
    shift: -shift * stride * strength,
    scale: 1 + scale * strength,
  });
  return [place(step(phase)), place(step(phase + 0.5))];
}

export function heading(distance: number, sideways: boolean): number {
  const walking = sideways ? -90 : 0;
  const turn = smooth(clamp(0, 1, Math.abs(distance) / TURN_SPAN));
  return REST_TILT + (walking - REST_TILT) * turn;
}
