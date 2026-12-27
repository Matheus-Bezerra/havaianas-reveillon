import type { Powder } from "@/data/fireworks";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import type { Point } from "./strap";

export type Scene = { width: number; height: number; horizon: number; shore: number };

type Colors = Pick<Powder, "color" | "accent">;

type Burst = Colors & Point & { reach: number; born: number; spin: number };

type Flight = Colors & {
  from: Point;
  to: Point;
  born: number;
  seconds: number;
  sprite: HTMLImageElement | null;
  size: number;
  land: () => void;
};

const LIFE = 2.1;
const SPIKES = 18;
const RINGS = [
  { count: 18, reach: 1, size: 0.17, swapped: false },
  { count: 11, reach: 0.56, size: 0.13, swapped: true },
] as const;
const DASHES = 8;
const TRAIL = 9;
const TAU = Math.PI * 2;

const outExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-9 * t));
const outQuad = (t: number) => 1 - (1 - t) ** 2;
const clamp = (t: number) => Math.min(1, Math.max(0, t));

const { width, height, outline } = SLIPPER_SCAN;

function slipperPath(): Path2D {
  const path = new Path2D();
  const rows = outline.filter((_, i) => i % 6 === 0 || i === outline.length - 1);
  const place = (x: number, y: number) =>
    path.lineTo((x - width / 2) / height, (y - height / 2) / height);
  rows.forEach(([y, left]) => place(left, y));
  rows.toReversed().forEach(([y, , right]) => place(right, y));
  path.closePath();
  return path;
}

function strapPath(): Path2D {
  const path = new Path2D();
  path.moveTo(-0.13, 0.19);
  path.quadraticCurveTo(-0.2, -0.08, 0.04, -0.33);
  path.quadraticCurveTo(0.2, -0.08, 0.1, 0.19);
  return path;
}

export class Sky {
  private readonly slipper = slipperPath();
  private readonly strap = strapPath();
  private bursts: Burst[] = [];
  private flights: Flight[] = [];

  get busy(): boolean {
    return this.bursts.length + this.flights.length > 0;
  }

  clear(): void {
    this.bursts = [];
    this.flights = [];
  }

  burst(at: Point, reach: number, { color, accent }: Colors, now: number): void {
    this.bursts.push({ ...at, reach, color, accent, born: now, spin: Math.random() * TAU });
  }

  launch(flight: Flight): void {
    this.flights.push(flight);
  }

  update(now: number): void {
    const landed = this.flights.filter(({ born, seconds }) => now - born >= seconds);
    this.flights = this.flights.filter((flight) => !landed.includes(flight));
    landed.forEach(({ land }) => land());
    this.bursts = this.bursts.filter(({ born }) => now - born < LIFE);
  }

  drawBursts(ctx: CanvasRenderingContext2D, now: number, scene: Scene): void {
    for (const burst of this.bursts) this.reflect(ctx, burst, now, scene);
    for (const burst of this.bursts) this.explode(ctx, burst, now);
  }

  drawFlights(ctx: CanvasRenderingContext2D, now: number): void {
    for (const flight of this.flights) this.fly(ctx, flight, now);
  }

  private explode(ctx: CanvasRenderingContext2D, burst: Burst, now: number): void {
    const { x, y, reach, color, accent, spin } = burst;
    const age = (now - burst.born) / LIFE;
    this.star(ctx, burst, age);
    const spread = outExpo(age * 1.5);
    const fall = reach * 0.42 * age ** 2;
    const fade = 1 - clamp((age - 0.5) / 0.5) ** 1.6;

    for (const ring of RINGS) {
      const size = reach * ring.size * Math.min(1, age * 9) * fade * 2;
      const body = ring.swapped ? accent : color;
      const band = ring.swapped ? color : accent;
      for (let i = 0; i < ring.count; i++) {
        const angle = spin + (i / ring.count) * TAU;
        const uneven = 1 + 0.09 * Math.sin(i * 2.4 + spin);
        const distance = reach * ring.reach * spread * uneven;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        ctx.fillStyle = body;
        for (let dot = 1; dot <= 3; dot++) {
          const back = distance * (1 - dot * 0.14) - size * 0.4;
          if (back <= 0) continue;
          ctx.beginPath();
          ctx.arc(x + cos * back, y + sin * back + fall * 0.8, size * (0.09 - dot * 0.02), 0, TAU);
          ctx.fill();
        }
        ctx.save();
        ctx.translate(x + cos * distance, y + sin * distance + fall);
        ctx.rotate(angle + Math.PI / 2 + Math.sin(age * 9 + i) * 0.25 * age);
        ctx.scale(size, size);
        ctx.fill(this.slipper);
        ctx.strokeStyle = band;
        ctx.lineWidth = 0.075;
        ctx.lineCap = "round";
        ctx.stroke(this.strap);
        ctx.restore();
      }
    }
  }

  private star(ctx: CanvasRenderingContext2D, burst: Burst, age: number): void {
    const { x, y, reach, color, spin } = burst;
    const time = age / 0.26;
    if (time >= 1) return;
    const outer = reach * 0.72 * outExpo(time);
    const inner = outer * clamp((time - 0.18) / 0.82) ** 0.7;
    ctx.beginPath();
    for (let i = 0; i < SPIKES * 2; i++) {
      const angle = spin + (i / (SPIKES * 2)) * TAU;
      const radius = outer * (i % 2 ? 0.72 : 1.06 + 0.16 * Math.sin(i * 2.4));
      ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.moveTo(x + inner, y);
    ctx.arc(x, y, inner, 0, TAU, true);
    ctx.fillStyle = time < 0.14 ? "#FFFFFF" : color;
    ctx.fill("evenodd");
  }

  private reflect(
    ctx: CanvasRenderingContext2D,
    burst: Burst,
    now: number,
    { width: wide, height: tall, horizon, shore }: Scene,
  ): void {
    const age = (now - burst.born) / LIFE;
    const light = Math.min(1, age * 12) * (1 - age) ** 1.4;
    ctx.save();
    ctx.fillStyle = burst.color;
    ctx.globalAlpha = light * 0.045;
    ctx.fillRect(0, horizon, wide, tall - horizon);
    const depth = shore - horizon;
    for (let i = 0; i < DASHES; i++) {
      const near = i / (DASHES - 1);
      const thick = depth * (0.025 + near * 0.045);
      const sway = Math.sin(now * 3 + i * 1.9);
      const length = burst.reach * (0.95 - near * 0.4) * (0.75 + 0.25 * sway) * (0.4 + light * 0.6);
      ctx.globalAlpha = light * (0.85 - near * 0.35);
      ctx.fillStyle = i % 3 === 1 ? burst.accent : burst.color;
      ctx.beginPath();
      ctx.roundRect(
        burst.x - length / 2 + sway * depth * 0.12,
        horizon + depth * (0.05 + near * 0.72),
        length,
        thick,
        thick / 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }

  private fly(ctx: CanvasRenderingContext2D, flight: Flight, now: number): void {
    const { from, to, sprite, size, color, accent } = flight;
    const time = clamp((now - flight.born) / flight.seconds);
    const at = (t: number): Point => {
      const rise = outQuad(clamp(t));
      return { x: from.x + (to.x - from.x) * rise ** 1.15, y: from.y + (to.y - from.y) * rise };
    };
    for (let i = TRAIL; i > 0; i--) {
      const past = time - i * 0.035;
      if (past < 0) continue;
      const { x, y } = at(past);
      ctx.fillStyle = i % 3 === 0 ? accent : color;
      ctx.beginPath();
      ctx.arc(x, y, size * 0.13 * (1 - i / (TRAIL + 1)), 0, TAU);
      ctx.fill();
    }
    const { x, y } = at(time);
    const scale = 1 - time * 0.5;
    if (!sprite?.naturalWidth) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, size * 0.14, 0, TAU);
      ctx.fill();
      return;
    }
    const tall = size * scale;
    const wide = (tall * sprite.naturalWidth) / sprite.naturalHeight;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * TAU * 1.5);
    ctx.drawImage(sprite, -wide / 2, -tall / 2, wide, tall);
    ctx.restore();
  }
}
