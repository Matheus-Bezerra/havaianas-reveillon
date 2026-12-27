import { BALL_COLORS } from "@/data/beach";

type Vector = readonly [number, number, number];
type Matrix = readonly [Vector, Vector, Vector];

const GOLDEN = (1 + Math.sqrt(5)) / 2;
const PATCH = 0.36;
const EDGE = 0.985;

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: Vector): Vector => {
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
};
const blend = (a: Vector, b: Vector, share: number): Vector =>
  unit([a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share]);

const CENTERS: readonly Vector[] = [-1, 1].flatMap((a) =>
  [-GOLDEN, GOLDEN].flatMap((b): Vector[] => [unit([0, a, b]), unit([a, b, 0]), unit([b, 0, a])]),
);

const NEIGHBOR = 1 / Math.sqrt(5) - 0.01;

const PATCHES = CENTERS.map((center) => {
  const near = CENTERS.filter((other) => other !== center && dot(center, other) > NEIGHBOR);
  const axis = blend(center, near[0], 0.5);
  const flat = dot(axis, center);
  const right = unit([
    axis[0] - center[0] * flat,
    axis[1] - center[1] * flat,
    axis[2] - center[2] * flat,
  ]);
  const up: Vector = [
    center[1] * right[2] - center[2] * right[1],
    center[2] * right[0] - center[0] * right[2],
    center[0] * right[1] - center[1] * right[0],
  ];
  const ordered = near.toSorted(
    (a, b) => Math.atan2(dot(a, up), dot(a, right)) - Math.atan2(dot(b, up), dot(b, right)),
  );
  return { center, corners: ordered.map((other) => blend(center, other, PATCH)) };
});

const SEAMS = CENTERS.flatMap((center, i) =>
  CENTERS.slice(i + 1)
    .filter((other) => dot(center, other) > NEIGHBOR)
    .map((other) => [blend(center, other, PATCH), blend(other, center, PATCH)] as const),
);

const START: Matrix = [
  [0.94, 0.12, 0.31],
  [-0.22, 0.92, 0.32],
  [-0.25, -0.37, 0.89],
];

export class Ball {
  private turn: Matrix = START;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  resize(size: number): void {
    const pixels = Math.round(size * Math.min(window.devicePixelRatio, 2));
    this.canvas.width = pixels;
    this.canvas.height = pixels;
    this.draw();
  }

  roll(dx: number, dy: number, radius: number): void {
    const distance = Math.hypot(dx, dy);
    if (distance < 0.01) return;
    const angle = distance / radius;
    const x = -dy / distance;
    const y = dx / distance;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const rest = 1 - cos;
    const spin: Matrix = [
      [cos + x * x * rest, x * y * rest, y * sin],
      [x * y * rest, cos + y * y * rest, -x * sin],
      [-y * sin, x * sin, cos],
    ];
    const [a, b, c] = this.turn;
    const row = (r: Vector): Vector => [
      r[0] * a[0] + r[1] * b[0] + r[2] * c[0],
      r[0] * a[1] + r[1] * b[1] + r[2] * c[1],
      r[0] * a[2] + r[1] * b[2] + r[2] * c[2],
    ];
    this.turn = [row(spin[0]), row(spin[1]), row(spin[2])];
    this.draw();
  }

  private place(point: Vector): Vector {
    return [dot(this.turn[0], point), dot(this.turn[1], point), dot(this.turn[2], point)];
  }

  private draw(): void {
    const context = this.canvas.getContext("2d");
    if (!context) return;
    const half = this.canvas.width / 2;
    const flat = ([x, y, z]: Vector): [number, number] => {
      const stretch = z < 0 ? 1 / Math.hypot(x, y) : 1;
      return [half + x * stretch * half * EDGE, half + y * stretch * half * EDGE];
    };
    context.clearRect(0, 0, half * 2, half * 2);
    context.save();
    context.beginPath();
    context.arc(half, half, half * EDGE, 0, Math.PI * 2);
    context.fillStyle = BALL_COLORS.skin;
    context.fill();
    context.clip();
    context.fillStyle = BALL_COLORS.patch;
    context.strokeStyle = BALL_COLORS.patch;
    context.lineJoin = "round";
    context.lineWidth = half * 0.07;
    for (const { center, corners } of PATCHES) {
      if (this.place(center)[2] < -0.3) continue;
      const seen = corners.map((corner) => this.place(corner));
      if (seen.every(([, , z]) => z < 0)) continue;
      context.beginPath();
      seen.forEach((corner) => context.lineTo(...flat(corner)));
      context.closePath();
      context.fill();
      context.stroke();
    }
    context.beginPath();
    for (const [from, to] of SEAMS) {
      const a = this.place(from);
      const b = this.place(to);
      if (a[2] < 0 && b[2] < 0) continue;
      context.moveTo(...flat(a));
      context.lineTo(...flat(b));
    }
    context.stroke();
    context.beginPath();
    context.arc(half, half, half * 1.1, 0, Math.PI * 2);
    context.arc(half * 0.8, half * 0.75, half * 1.02, 0, Math.PI * 2, true);
    context.fillStyle = BALL_COLORS.shade;
    context.fill();
    context.beginPath();
    context.arc(half, half, half * (EDGE - 0.03), 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
}
