import type { Point } from "@/data/audience";

export type Print = Point & { angle: number; left: boolean };

export type Trail = {
  path: readonly [Point, Point, Point, Point];
  foot: number;
  wobble: number;
  people: number;
};

export const MAX_STEPS = 24;

const SAMPLES = 120;
const STRIDE = 1.12;
const STANCE = 0.3;
const SIDE_BY_SIDE = 0.85;
const TOE_OUT = 7;
const CURLS = 2;

function bezier([a, b, c, d]: Trail["path"], t: number): Point {
  const u = 1 - t;
  const mix = (key: keyof Point) =>
    u ** 3 * a[key] + 3 * u * u * t * b[key] + 3 * u * t * t * c[key] + t ** 3 * d[key];
  return { x: mix("x"), y: mix("y") };
}

function curve({ path, foot, wobble }: Trail): Point[] {
  const centers = Array.from({ length: SAMPLES + 1 }, (_, i) => bezier(path, i / SAMPLES));
  if (!wobble) return centers;
  return centers.map((point, i) => {
    const before = centers[Math.max(0, i - 1)];
    const after = centers[Math.min(SAMPLES, i + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const t = i / SAMPLES;
    const sway = Math.sin(t * Math.PI * 2 * CURLS) * Math.sin(t * Math.PI) * wobble * foot;
    return {
      x: point.x - ((after.y - before.y) / length) * sway,
      y: point.y + ((after.x - before.x) / length) * sway,
    };
  });
}

export function layTrail(trail: Trail): Print[] {
  const { foot, people } = trail;
  const points = curve(trail);
  const stride = foot * STRIDE;
  const lanes = people === 1 ? [0] : [-SIDE_BY_SIDE, SIDE_BY_SIDE];
  const prints: Print[] = [];
  let walked = 0;
  let steps = 0;
  for (let i = 1; i < points.length && steps < MAX_STEPS; i++) {
    const from = points[i - 1];
    const to = points[i];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const heading = Math.atan2(to.y - from.y, to.x - from.x);
    while (walked + length >= steps * stride && steps < MAX_STEPS) {
      const share = length ? (steps * stride - walked) / length : 0;
      lanes.forEach((lane, person) => {
        const left = (steps + person) % 2 === 0;
        const side = (lane + (left ? -STANCE : STANCE)) * foot;
        prints.push({
          x: from.x + (to.x - from.x) * share - Math.sin(heading) * side,
          y: from.y + (to.y - from.y) * share + Math.cos(heading) * side,
          angle: (heading * 180) / Math.PI + 90 + (left ? -TOE_OUT : TOE_OUT),
          left,
        });
      });
      steps++;
    }
    walked += length;
  }
  return prints;
}
