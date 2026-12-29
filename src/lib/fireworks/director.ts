import { FINALE_COLORS, WISH_SHOTS } from "@/data/fireworks";
import { gsap, MQ } from "@/lib/gsap";
import { Sky, type Scene } from "./sky";
import { KNOT, Strap, type Point } from "./strap";

export type FireworkPhase = "night" | "finale" | "done";

type Layer = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null };

type Callbacks = {
  onShot: (count: number) => void;
  onPhase: (phase: FireworkPhase) => void;
};

const { clamp, random } = gsap.utils;
const SCAN_HEIGHT = 1400;
const BURIED = 0.12;
const SPRING = { stiffness: 620, damping: 13, settled: 0.4 } as const;
const PULL = { reach: 0.17, least: 0.2, tap: 8, lean: 0.95, auto: 0.85, firm: 0.7 } as const;
const FLIGHT = 0.72;
const RELOAD = 0.4;
const BARRAGE = { shells: 10, gap: 0.08, flight: 0.45, shown: 1 } as const;
const SPARK = { every: 1.3, reach: 0.55 } as const;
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
  private glow: gsap.core.Timeline | null = null;
  private sparkAt = 0;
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
  private grab: { id: number; start: Point; from: Point; moved: boolean } | null = null;
  private swallowClick = false;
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
    handle.addEventListener("lostpointercapture", this.drop);
    handle.addEventListener("dragstart", this.stay);
    handle.addEventListener("click", this.tap);
    window.addEventListener("pointermove", this.drag);
    window.addEventListener("pointerup", this.drop);
    window.addEventListener("pointercancel", this.cancel);
    window.addEventListener("mouseup", this.finish);
    window.addEventListener("blur", this.finish);
    gsap.ticker.add(this.tick);
  }

  destroy(): void {
    const handle = this.one("handle");
    handle.removeEventListener("pointerdown", this.press);
    handle.removeEventListener("lostpointercapture", this.drop);
    handle.removeEventListener("dragstart", this.stay);
    handle.removeEventListener("click", this.tap);
    window.removeEventListener("pointermove", this.drag);
    window.removeEventListener("pointerup", this.drop);
    window.removeEventListener("pointercancel", this.cancel);
    window.removeEventListener("mouseup", this.finish);
    window.removeEventListener("blur", this.finish);
    gsap.ticker.remove(this.tick);
    this.watcher.disconnect();
    gsap.killTweensOf(this.pull);
    this.context.revert();
  }

  setActive(active: boolean): void {
    this.active = active;
    this.glow?.paused(!active);
  }

  again(): void {
    if (this.phase !== "done") return;
    this.quiet();
    this.count = 0;
    this.loadedAt = this.clock + RELOAD;
    this.quietSince = this.clock;
    this.setPhase("night");
    this.callbacks.onShot(0);
    this.hideWords();
  }

  private quiet(): void {
    this.queue = [];
    this.restAt = null;
    this.sky.clear();
    this.glow?.kill();
    this.glow = null;
    this.dirty = true;
  }

  private hideWords(): void {
    this.context.add(() => {
      gsap.to(this.all("word"), {
        scale: 0,
        autoAlpha: 0,
        duration: this.still ? 0 : 0.25,
        ease: "back.in(2)",
        stagger: this.still ? 0 : 0.03,
        overwrite: true,
      });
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

  private get grabbable(): boolean {
    return this.phase === "night" && this.loadedAt !== null && !this.held;
  }

  private readonly press = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    if (event.pointerId === this.grab?.id) this.finish();
    this.swallowClick = !this.grabbable;
    if (!this.grabbable) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.grab = {
      id: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      from: { x: event.clientX - this.pull.x, y: event.clientY - this.pull.y },
      moved: false,
    };
    this.hold();
  };

  private readonly drag = (event: PointerEvent): void => {
    if (!this.grab || event.pointerId !== this.grab.id) return;
    if (event.buttons === 0) {
      this.finish();
      return;
    }
    const x = event.clientX - this.grab.from.x;
    const y = event.clientY - this.grab.from.y;
    const { start } = this.grab;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > PULL.tap) {
      this.grab.moved = true;
    }
    if (!this.grab.moved) return;
    const down = Math.max(0, y);
    const length = Math.hypot(x, down);
    const firm = this.reach * PULL.firm;
    const soft = this.reach - firm;
    const kept = length <= firm ? length : firm + soft * (1 - Math.exp((firm - length) / soft));
    const angle = clamp(-PULL.lean, PULL.lean, Math.atan2(x, down));
    this.pull.x = Math.sin(angle) * kept;
    this.pull.y = Math.cos(angle) * kept;
    this.dirty = true;
  };

  private readonly drop = (event: PointerEvent): void => {
    if (event.pointerId === this.grab?.id) this.finish();
  };

  private readonly finish = (): void => {
    if (!this.grab) return;
    const { moved } = this.grab;
    this.grab = null;
    this.swallowClick = moved;
    if (moved) this.release();
    else this.letGo();
  };

  private readonly stay = (event: DragEvent): void => {
    event.preventDefault();
  };

  private readonly cancel = (event: PointerEvent): void => {
    if (event.pointerId !== this.grab?.id) return;
    this.grab = null;
    this.letGo();
  };

  private readonly tap = (event: MouseEvent): void => {
    const swallowed = this.swallowClick && event.detail > 0;
    this.swallowClick = false;
    if (swallowed) return;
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
    if (power < PULL.least || !this.loaded) {
      this.letGo();
      return;
    }
    const index = this.count;
    const shot = WISH_SHOTS[index];
    const from = this.knot;
    const strength = clamp(0, 1, power * 1.12);
    const target = this.spotOf(index);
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
    if (last) this.restAt = this.clock + (this.still ? 0 : FLIGHT);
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
    this.barrage();
  }

  private barrage(): void {
    const hidden = this.all("word").filter((word) => Number(gsap.getProperty(word, "opacity")) < 1);
    this.context.add(() => {
      if (!hidden.length) return;
      gsap.to(hidden, {
        overwrite: true,
        autoAlpha: 1,
        scale: 1,
        duration: this.still ? 0 : 0.5,
        ease: "back.out(2)",
      });
    });
    if (this.still) {
      this.setPhase("done");
      return;
    }
    const { width, height, horizon } = this.scene;
    for (let i = 0; i < BARRAGE.shells; i++) {
      this.queue.push({
        at: this.clock + i * BARRAGE.gap,
        act: () => {
          const across = ((i * 7) % BARRAGE.shells) / (BARRAGE.shells - 1);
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
            seconds: BARRAGE.flight,
            sprite: null,
            size: this.ammoSize * 0.6,
            land: () => this.sky.burst(to, this.blast * random(0.6, 1), powder, this.clock),
          });
        },
      });
    }
    this.queue.push({ at: this.clock + BARRAGE.shown, act: () => this.shine() });
  }

  private shine(): void {
    this.setPhase("done");
    this.sparkAt = this.clock + SPARK.every;
    this.context.add(() => {
      this.glow = gsap.timeline({ repeat: -1, repeatDelay: 1.4 }).to(this.all("word"), {
        keyframes: { scale: [1, 1.12, 1], easeEach: "sine.inOut" },
        duration: 0.6,
        stagger: 0.14,
      });
    });
  }

  private spark(): void {
    if (this.still || this.phase !== "done") return;
    if (this.clock < this.sparkAt) return;
    this.sparkAt = this.clock + SPARK.every;
    const { width, height, horizon } = this.scene;
    const at = { x: random(0.06, 0.94) * width, y: random(height * 0.08, horizon * 0.8) };
    this.sky.burst(at, this.blast * SPARK.reach, random([...FINALE_COLORS]), this.clock);
  }

  private spotOf(index: number): Point {
    const { wide, tall } = WISH_SHOTS[index];
    const spot = this.wide ? wide : tall;
    return { x: (spot.x / 100) * this.scene.width, y: (spot.y / 100) * this.scene.height };
  }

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
    this.spark();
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
