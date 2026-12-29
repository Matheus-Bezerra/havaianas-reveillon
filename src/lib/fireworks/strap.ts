import { SLIPPER_SCAN } from "@/data/slipper-scan";
import type { StrapStation } from "@/data/types";
import { screenTexture } from "@/lib/slipper/textures";

export type Point = { x: number; y: number };

type Station = { share: number; bow: Point; half: Point; front: Point; back: Point };

type Arm = { stations: Station[]; start: Point; end: Point; rest: number; length: number };

const { width, height, strap } = SLIPPER_SCAN;
const TEXTURE = { width: 512, height: 1024 } as const;
const MAX_SLACK = 1.5;
const THINNING = 0.32;
const BLEED = 0.7;

const mix = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

const turned = ({ x, y }: Point, angle: number): Point => ({
  x: x * Math.cos(angle) - y * Math.sin(angle),
  y: x * Math.sin(angle) + y * Math.cos(angle),
});

const flipped = (x: number, y: number): Point => ({ x: width / 2 - x, y: height - y });

function buildArm(rows: readonly StrapStation[]): Arm {
  const centers = rows.map(([ax, ay, , bx, by]) => flipped((ax + bx) / 2, (ay + by) / 2));
  const walked = [0];
  centers.slice(1).forEach((center, i) => {
    walked.push(walked[i] + Math.hypot(center.x - centers[i].x, center.y - centers[i].y));
  });
  const length = walked[walked.length - 1];
  const start = centers[0];
  const end = centers[centers.length - 1];
  const stations = rows.map(([ax, ay, , bx, by], i) => {
    const share = walked[i] / length;
    const line = mix(start, end, share);
    return {
      share,
      bow: { x: centers[i].x - line.x, y: centers[i].y - line.y },
      half: { x: (bx - ax) / 2, y: (by - ay) / 2 },
      front: { x: (ax / width) * TEXTURE.width, y: (ay / height) * TEXTURE.height },
      back: { x: (bx / width) * TEXTURE.width, y: (by / height) * TEXTURE.height },
    };
  });
  return {
    stations,
    start,
    end,
    length,
    rest: Math.hypot(end.x - start.x, end.y - start.y),
  };
}

const ARMS = [buildArm(strap.left), buildArm(strap.right)];

export const KNOT = flipped(318, 228);

type Triangle = readonly [Point, Point, Point];

function drawTriangle(
  ctx: CanvasRenderingContext2D,
  texture: CanvasImageSource,
  from: Triangle,
  to: Triangle,
): void {
  const [s0, s1, s2] = from;
  const [d0, d1, d2] = to;
  const area = (s1.x - s0.x) * (s2.y - s0.y) - (s2.x - s0.x) * (s1.y - s0.y);
  if (Math.abs(area) < 0.01) return;
  const across = (p0: number, p1: number, p2: number) =>
    ((p1 - p0) * (s2.y - s0.y) - (p2 - p0) * (s1.y - s0.y)) / area;
  const down = (p0: number, p1: number, p2: number) =>
    ((p2 - p0) * (s1.x - s0.x) - (p1 - p0) * (s2.x - s0.x)) / area;
  const a = across(d0.x, d1.x, d2.x);
  const b = across(d0.y, d1.y, d2.y);
  const c = down(d0.x, d1.x, d2.x);
  const d = down(d0.y, d1.y, d2.y);
  const middle = { x: (d0.x + d1.x + d2.x) / 3, y: (d0.y + d1.y + d2.y) / 3 };

  ctx.save();
  ctx.beginPath();
  for (const point of to) {
    const reach = Math.hypot(point.x - middle.x, point.y - middle.y) || 1;
    ctx.lineTo(
      point.x + ((point.x - middle.x) / reach) * BLEED,
      point.y + ((point.y - middle.y) / reach) * BLEED,
    );
  }
  ctx.clip();
  ctx.transform(a, b, c, d, d0.x - a * s0.x - c * s0.y, d0.y - b * s0.x - d * s0.y);
  ctx.drawImage(texture, 0, 0);
  ctx.restore();
}

export class Strap {
  private texture: HTMLCanvasElement | null = null;

  constructor(onReady: () => void) {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      Object.assign(canvas, TEXTURE);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, TEXTURE.width, TEXTURE.height);
      this.texture = canvas;
      onReady();
    };
    image.crossOrigin = "anonymous";
    image.src = screenTexture("strap");
  }

  draw(
    ctx: CanvasRenderingContext2D,
    origin: Point,
    unit: number,
    pull: Point,
    shadow: string,
  ): void {
    const { texture } = this;
    if (!texture) return;
    for (const arm of ARMS) {
      const start = { x: arm.start.x + pull.x / unit, y: arm.start.y + pull.y / unit };
      const span = { x: arm.end.x - start.x, y: arm.end.y - start.y };
      const reach = Math.hypot(span.x, span.y);
      const full = arm.length ** 2;
      const slack = Math.min(
        MAX_SLACK,
        Math.sqrt(Math.max(0, full - reach ** 2) / (full - arm.rest ** 2)),
      );
      const angle =
        Math.atan2(span.y, span.x) - Math.atan2(arm.end.y - arm.start.y, arm.end.x - arm.start.x);
      const thin = 1 - THINNING * Math.min(1, Math.max(0, reach / arm.length - 1));
      const edges = arm.stations.map(({ share, bow, half }) => {
        const line = mix(start, arm.end, share);
        const bent = turned(bow, angle);
        const side = turned(half, angle);
        const center = { x: line.x + bent.x * slack, y: line.y + bent.y * slack };
        const place = (sign: number): Point => ({
          x: origin.x + (center.x + side.x * thin * sign) * unit,
          y: origin.y + (center.y + side.y * thin * sign) * unit,
        });
        return { front: place(1), back: place(-1) };
      });

      ctx.beginPath();
      edges.forEach(({ front }) => ctx.lineTo(front.x, front.y));
      edges.toReversed().forEach(({ back }) => ctx.lineTo(back.x, back.y));
      ctx.closePath();
      ctx.save();
      ctx.translate(unit * 14, unit * 26);
      ctx.fillStyle = shadow;
      ctx.fill();
      ctx.restore();

      for (let i = 1; i < edges.length; i++) {
        const [a, b] = [arm.stations[i - 1], arm.stations[i]];
        const [p, q] = [edges[i - 1], edges[i]];
        drawTriangle(ctx, texture, [a.front, a.back, b.front], [p.front, p.back, q.front]);
        drawTriangle(ctx, texture, [b.front, b.back, a.back], [q.front, q.back, p.back]);
      }
    }
  }
}
