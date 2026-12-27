import { DAWN_RINGS, FINALE_COLORS, WISH_SHOTS } from "@/data/fireworks";
import { gsap, MQ } from "@/lib/gsap";
import { Sky, type Scene } from "./sky";
import { KNOT, Strap, type Point } from "./strap";

export type FireworkPhase = "night" | "finale" | "day";

type Layer = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null };

type Callbacks = {
  onShot: (count: number) => void;
  onPhase: (phase: FireworkPhase) => void;
};

const { clamp, random } = gsap.utils;
const SCAN_HEIGHT = 1400;
const BURIED = 0.12;
const SPRING = { stiffness: 620, damping: 13, settled: 0.4 } as const;
const PULL = { reach: 0.17, least: 0.2, tap: 8, lean: 0.95, auto: 0.85 } as const;
const FLIGHT = 0.72;
const RELOAD = 0.4;
const REST = 1.7;
const FINALE = { shells: 15, gap: 0.15, tail: 1.3 } as const;
const NUDGE = { every: 2.6, seconds: 0.9, reach: 0.045 } as const;
const AMMO_SHADOW = "rgb(7 22 43 / 0.45)";
const STILL_AGE = 0.6;
const STRAP_SHADOW = "rgb(7 22 43 / 0.28)";

export class FireworksDirector {
  private readonly sky = new Sky();
  private readonly strap: Strap;
  private readonly back: Layer;
  private readonly front: Layer;
  private readonly context = gsap.context(() => undefined);
  private readonly watcher: ResizeObserver;
  private readonly sprites: HTMLImageElement[];
  private readonly pull: Point = { x: 0, y: 0 };
  private readonly speed: Point = { x: 0, y: 0 };
  private readonly dawn = DAWN_RINGS.map(() => ({ reach: 0 }));
  private scene: Scene = { width: 0, height: 0, horizon: 0, shore: 0 };
  private origin: Point = { x: 0, y: 0 };
  private unit = 0;
  private wide = true;
  private queue: { at: number; act: () => void }[] = [];
  private clock = 0;
  private phase: FireworkPhase = "night";
  private count = 0;
  private loadedAt: number | null = 0;
  private restAt: number | null = null;
  private quietSince = 0;
  private grab: { id: number; from: Point; moved: boolean } | null = null;
  private held = false;
  private moving = false;
  private springing = false;
  private dirty = true;
  private active = true;

  constructor(
    private readonly root: HTMLElement,
    private readonly still: boolean,
    sprites: readonly string[],
    private readonly callbacks: Callbacks,
  ) {
    this.back = this.layer("sky");
    this.front = this.layer("strap");
    this.strap = new Strap(this.redraw);
    this.sprites = sprites.map((src) => {
      const image = new Image();
      image.onload = this.redraw;
      image.src = src;
      return image;
    });
    this.measure();
    this.watcher = new ResizeObserver(this.measure);
    this.watcher.observe(root);
    const handle = this.one("handle");
    handle.addEventListener("pointerdown", this.press);
    handle.addEventListener("pointermove", this.drag);
    handle.addEventListener("pointerup", this.drop);
    handle.addEventListener("pointercancel", this.cancel);
    handle.addEventListener("click", this.tap);
    gsap.ticker.add(this.tick);
  }

  destroy(): void {
    const handle = this.one("handle");
    handle.removeEventListener("pointerdown", this.press);
    handle.removeEventListener("pointermove", this.drag);
    handle.removeEventListener("pointerup", this.drop);
    handle.removeEventListener("pointercancel", this.cancel);
    handle.removeEventListener("click", this.tap);
    gsap.ticker.remove(this.tick);
    this.watcher.disconnect();
    gsap.killTweensOf([this.pull, ...this.dawn]);
    this.context.revert();
    this.all("ring").forEach((ring) => {
      ring.style.clipPath = "";
    });
  }

  setActive(active: boolean): void {
    this.active = active;
  }

  again(): void {
    if (this.phase !== "day") return;
    this.count = 0;
    this.loadedAt = this.clock + 0.9;
    this.restAt = null;
    this.quietSince = this.clock;
    this.sky.clear();
    this.setPhase("night");
    this.callbacks.onShot(0);
    this.context.add(() => {
      const seconds = this.still ? 0 : 0.9;
      gsap.to(this.all("night"), { opacity: 1, duration: seconds });
      gsap.to(this.all("day"), { opacity: 0, duration: seconds });
      gsap.to(this.dawn, {
        reach: 0,
        duration: seconds,
        stagger: { each: this.still ? 0 : 0.07, from: "end" },
        ease: "power2.in",
        onUpdate: this.paintDawn,
        onComplete: this.paintDawn,
      });
      gsap.set(this.all("word"), { autoAlpha: 0 });
    });
  }

  private all(name: string): HTMLElement[] {
    return [...this.root.querySelectorAll<HTMLElement>(`[data-fire="${name}"]`)];
  }

  private one(name: string): HTMLElement {
    return this.all(name)[0];
  }

  private layer(name: string): Layer {
    const canvas = this.one(name) as HTMLCanvasElement;
    return { canvas, ctx: canvas.getContext("2d") };
  }

  private get now(): number {
    return this.still ? STILL_AGE : this.clock;
  }

  private get birth(): number {
    return this.still ? 0 : this.clock;
  }

  private readonly redraw = (): void => {
    this.dirty = true;
  };

  private readonly measure = (): void => {
    const { clientWidth: width, clientHeight: height } = this.root;
    const sea = this.one("sea");
    const slipper = this.one("slipper");
    const ground = this.one("ground");
    const size = slipper.offsetHeight / (1 - BURIED);
    this.scene = {
      width,
      height,
      horizon: sea.offsetTop,
      shore: sea.offsetTop + sea.offsetHeight,
    };
    this.unit = size / SCAN_HEIGHT;
    this.origin = { x: ground.offsetLeft, y: ground.offsetTop - size * (1 - BURIED) };
    this.wide = window.matchMedia(MQ.desktop).matches;
    const density = Math.min(window.devicePixelRatio, 2);
    for (const { canvas, ctx } of [this.back, this.front]) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx?.setTransform(density, 0, 0, density, 0, 0);
    }
    this.paintDawn();
    this.dirty = true;
  };

  private get knot(): Point {
    return {
      x: this.origin.x + KNOT.x * this.unit + this.pull.x,
      y: this.origin.y + KNOT.y * this.unit + this.pull.y,
    };
  }

  private get reach(): number {
    return this.scene.height * PULL.reach;
  }

  private get loaded(): boolean {
    return this.loadedAt !== null && this.clock >= this.loadedAt;
  }

  private get ready(): boolean {
    return this.phase === "night" && this.loaded && !this.held;
  }

  private readonly press = (event: PointerEvent): void => {
    if (event.button !== 0 || !this.ready) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.grab = { id: event.pointerId, from: { x: event.clientX, y: event.clientY }, moved: false };
    this.hold();
  };

  private readonly drag = (event: PointerEvent): void => {
    if (!this.grab || event.pointerId !== this.grab.id) return;
    const x = event.clientX - this.grab.from.x;
    const y = event.clientY - this.grab.from.y;
    if (Math.hypot(x, y) > PULL.tap) this.grab.moved = true;
    const down = Math.max(0, y);
    const length = Math.hypot(x, down);
    const kept = this.reach * (1 - Math.exp(-length / this.reach));
    const angle = clamp(-PULL.lean, PULL.lean, Math.atan2(x, down));
    this.pull.x = Math.sin(angle) * kept;
    this.pull.y = Math.cos(angle) * kept;
    this.dirty = true;
  };

  private readonly drop = (event: PointerEvent): void => {
    if (!this.grab || event.pointerId !== this.grab.id) return;
    const { moved } = this.grab;
    this.grab = null;
    if (moved) this.release();
    else this.held = false;
  };

  private readonly cancel = (): void => {
    this.grab = null;
    this.letGo();
  };

  private readonly tap = (): void => {
    if (this.moving || !this.ready || Math.hypot(this.pull.x, this.pull.y) > PULL.tap * 2) return;
    this.hold();
    this.moving = true;
    const aim = random(-0.55, 0.55);
    const length = this.reach * PULL.auto;
    const target = { x: Math.sin(aim) * length, y: Math.cos(aim) * length };
    this.context.add(() => {
      gsap.to(this.pull, {
        ...target,
        duration: this.still ? 0 : 0.42,
        ease: "power2.out",
        onUpdate: this.redraw,
        onComplete: () => {
          this.moving = false;
          this.release();
        },
      });
    });
  };

  private hold(): void {
    this.held = true;
    this.springing = false;
    this.speed.x = 0;
    this.speed.y = 0;
  }

  private letGo(): void {
    this.held = false;
    this.springing = true;
    this.quietSince = this.clock;
    if (this.still) {
      Object.assign(this.pull, { x: 0, y: 0 });
      this.springing = false;
      this.dirty = true;
    }
  }

  private release(): void {
    const power = Math.hypot(this.pull.x, this.pull.y) / this.reach;
    if (power < PULL.least) {
      this.letGo();
      return;
    }
    const index = this.count;
    const shot = WISH_SHOTS[index];
    const from = this.knot;
    const { width, height } = this.scene;
    const strength = clamp(0, 1, power * 1.12);
    const spot = this.wide ? shot.wide : shot.tall;
    const target = { x: (spot.x / 100) * width, y: (spot.y / 100) * height };
    this.count += 1;
    const last = this.count >= WISH_SHOTS.length;
    this.loadedAt = last ? null : this.clock + RELOAD;
    this.callbacks.onShot(this.count);
    const land = () => this.explode(index, target, strength);
    if (this.still) land();
    else {
      this.sky.launch({
        ...shot,
        from,
        to: target,
        born: this.clock,
        seconds: FLIGHT,
        sprite: this.sprites[index],
        size: this.ammoSize,
        land,
      });
    }
    this.letGo();
    if (last) this.restAt = this.clock + FLIGHT + REST;
  }

  private get blast(): number {
    return Math.min(this.scene.width * 0.36, this.scene.height * 0.27);
  }

  private get ammoSize(): number {
    return this.unit * SCAN_HEIGHT * 0.34;
  }

  private explode(index: number, at: Point, strength: number): void {
    this.sky.burst(at, this.blast * (0.72 + strength * 0.42), WISH_SHOTS[index], this.birth);
    this.dirty = true;
    const word = this.all("word")[index];
    this.context.add(() => {
      if (this.still) gsap.set(word, { autoAlpha: 1 });
      else {
        gsap.fromTo(
          word,
          { autoAlpha: 1, scale: 0, rotation: index % 2 ? 14 : -14 },
          { scale: 1, rotation: index % 2 ? 3 : -3, duration: 0.9, ease: "elastic.out(1,0.5)" },
        );
      }
    });
  }

  private setPhase(phase: FireworkPhase): void {
    this.phase = phase;
    this.callbacks.onPhase(phase);
  }

  private finale(): void {
    this.restAt = null;
    this.loadedAt = null;
    this.setPhase("finale");
    if (this.still) {
      this.rise();
      return;
    }
    const { width, height, horizon } = this.scene;
    for (let i = 0; i < FINALE.shells; i++) {
      this.queue.push({
        at: this.clock + i * FINALE.gap,
        act: () => {
          const across = ((i * 7) % FINALE.shells) / (FINALE.shells - 1);
          const to = {
            x: width * (0.08 + across * 0.84),
            y: random(height * 0.08, horizon * 0.72),
          };
          const powder = FINALE_COLORS[i % FINALE_COLORS.length];
          this.sky.launch({
            ...powder,
            from: { x: width / 2 + (to.x - width / 2) * 0.6, y: horizon },
            to,
            born: this.clock,
            seconds: 0.5,
            sprite: null,
            size: this.ammoSize * 0.6,
            land: () => this.sky.burst(to, this.blast * random(0.6, 1.05), powder, this.clock),
          });
        },
      });
    }
    this.queue.push({
      at: this.clock + FINALE.shells * FINALE.gap + FINALE.tail,
      act: () => this.rise(),
    });
  }

  private rise(): void {
    this.setPhase("day");
    if (this.still) {
      this.sky.clear();
      this.dirty = true;
    }
    this.context.add(() => {
      const seconds = this.still ? 0 : 1.5;
      gsap.to(this.all("night"), { opacity: 0, duration: seconds, ease: "power1.inOut" });
      gsap.to(this.all("day"), { opacity: 1, duration: seconds, ease: "power1.inOut" });
      gsap.to(this.all("word"), {
        scale: this.still ? 1 : 0,
        autoAlpha: 0,
        duration: this.still ? 0 : 0.35,
        ease: "back.in(2)",
        stagger: this.still ? 0 : 0.05,
      });
      gsap.to(this.dawn, {
        reach: (i: number) => DAWN_RINGS[i].reach,
        duration: seconds,
        stagger: this.still ? 0 : 0.16,
        ease: "back.out(1.15)",
        onUpdate: this.paintDawn,
        onComplete: this.paintDawn,
      });
    });
  }

  private readonly paintDawn = (): void => {
    const { width, horizon } = this.scene;
    const full = Math.hypot(width / 2, horizon);
    this.all("ring").forEach((ring, i) => {
      const radius = Math.max(0, this.dawn[i].reach) * full;
      ring.style.clipPath = `circle(${radius.toFixed(1)}px at 50% 100%)`;
    });
  };

  private readonly tick = (_time: number, delta: number): void => {
    if (!this.active) return;
    const step = Math.min(delta / 1000, 0.05);
    this.clock += step;
    const due = this.queue.filter(({ at }) => at <= this.clock);
    this.queue = this.queue.filter(({ at }) => at > this.clock);
    due.forEach(({ act }) => act());
    if (this.restAt !== null && !this.held && this.clock >= this.restAt) this.finale();
    if (!this.still) this.sky.update(this.clock);
    this.spring(step);
    this.nudge();
    const loading = this.loadedAt !== null && this.clock < this.loadedAt + 0.5;
    if (this.dirty || loading || this.springing || (this.sky.busy && !this.still)) this.draw();
  };

  private spring(step: number): void {
    if (this.held || !this.springing) return;
    const slices = 4;
    const slice = step / slices;
    for (let i = 0; i < slices; i++) {
      for (const axis of ["x", "y"] as const) {
        this.speed[axis] +=
          (-SPRING.stiffness * this.pull[axis] - SPRING.damping * this.speed[axis]) * slice;
        this.pull[axis] += this.speed[axis] * slice;
      }
    }
    const { settled } = SPRING;
    if (
      Math.hypot(this.pull.x, this.pull.y) < settled &&
      Math.hypot(this.speed.x, this.speed.y) < settled * 10
    ) {
      Object.assign(this.pull, { x: 0, y: 0 });
      Object.assign(this.speed, { x: 0, y: 0 });
      this.springing = false;
      this.dirty = true;
    }
  }

  private nudge(): void {
    if (this.still || this.springing || !this.ready || this.count > 0) return;
    const time = (this.clock - this.quietSince) % NUDGE.every;
    const share = (time - NUDGE.every + NUDGE.seconds) / NUDGE.seconds;
    const next = share > 0 ? Math.sin(share * Math.PI) ** 2 * this.scene.height * NUDGE.reach : 0;
    if (next === this.pull.y) return;
    this.pull.y = next;
    this.dirty = true;
  }

  private draw(): void {
    const { scene } = this;
    const sky = this.back.ctx;
    const ctx = this.front.ctx;
    if (!sky || !ctx) return;
    this.dirty = false;
    sky.clearRect(0, 0, scene.width, scene.height);
    this.sky.drawBursts(sky, this.now, scene);
    ctx.clearRect(0, 0, scene.width, scene.height);
    this.strap.draw(ctx, this.origin, this.unit, this.pull, STRAP_SHADOW);
    this.ammo(ctx);
    this.sky.drawFlights(ctx, this.now);
  }

  private ammo(ctx: CanvasRenderingContext2D): void {
    if (!this.loaded || this.loadedAt === null) return;
    const sprite = this.sprites[this.count];
    if (!sprite.naturalWidth) return;
    const grown = this.still
      ? 1
      : gsap.parseEase("back.out(2.2)")(clamp(0, 1, (this.clock - this.loadedAt) / 0.4));
    const tall = this.ammoSize * grown;
    const wide = (tall * sprite.naturalWidth) / sprite.naturalHeight;
    const { x, y } = this.knot;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(-this.pull.x, Math.max(this.pull.y, this.reach * 0.5)));
    ctx.shadowColor = AMMO_SHADOW;
    ctx.shadowBlur = this.unit * 40;
    ctx.shadowOffsetY = this.unit * 24;
    ctx.drawImage(sprite, -wide / 2, -tall * 0.72, wide, tall);
    ctx.restore();
  }
}
