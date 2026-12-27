import { gsap } from "@/lib/gsap";
import { Ball } from "./ball";
import { planted, REST_TILT, SIDES } from "./goal";

const GROUND_CLIP = "polygon(-100vw -200vh, 100vw -200vh, 100vw 0px, -100vw 0px)";
const TOWEL = { rolled: "inset(-1% -6% 100% -6%)", spread: "inset(-1% -6% -6% -6%)" } as const;
const NO_CLIP = "none";
const FULL_DEPTH = 0.66;
const SEA_DEPTH = 0.3;
const FEET_GAP = 0.2;
const GRAINS_PER_PUFF = 7;
const KICK = { windup: 0.16, roll: 0.62, escape: 0.42 } as const;
const PERSPECTIVE = 1400;

type Point = { x: number; y: number };

type Goal = {
  element: HTMLElement;
  clip: HTMLElement;
  feet: HTMLElement[];
  shadows: HTMLElement[];
  mounds: HTMLElement[];
  ground: Point;
  size: number;
  depth: number;
};

type Callbacks = {
  onTowel: (index: number) => void;
  onOpen: (index: number | null) => void;
  onSettle: (index: number | null) => void;
};

export class BeachDirector {
  private readonly goals: Goal[];
  private readonly ball: Ball;
  private readonly ballState = { x: 0, y: 0, scale: 1, hop: 0 };
  private readonly lastBall = { x: 0, y: 0 };
  private readonly context = gsap.context(() => undefined);
  private readonly watcher: ResizeObserver;
  private timeline: gsap.core.Timeline | null = null;
  private open: number | null = null;
  private entered: boolean;
  private show = 0;
  private ballSize = 0;
  private nextGrain = 0;
  private spot: Point = { x: 0, y: 0 };

  constructor(
    private readonly root: HTMLElement,
    private readonly still: boolean,
    private readonly callbacks: Callbacks,
  ) {
    this.entered = still;
    this.ball = new Ball(this.one("ball-skin") as HTMLCanvasElement);
    this.goals = this.all("goal").map((element) => {
      const inside = (name: string) => [
        ...element.querySelectorAll<HTMLElement>(`[data-beach="${name}"]`),
      ];
      return {
        element,
        clip: inside("clip")[0],
        feet: inside("foot"),
        shadows: inside("shadow"),
        mounds: inside("mound"),
        ground: { x: 0, y: 0 },
        size: 0,
        depth: 0,
      };
    });
    this.measure();
    this.watcher = new ResizeObserver(() => this.measure());
    this.watcher.observe(root);
  }

  destroy(): void {
    this.watcher.disconnect();
    this.timeline?.kill();
    this.context.revert();
  }

  enter(): void {
    if (this.entered) return;
    this.entered = true;
    this.run((timeline) => {
      this.goals.forEach((goal, i) => {
        timeline.add(this.dive(goal, -this.show * 2.4), i * 0.11);
      });
      timeline.set(this.one("ball"), { autoAlpha: 1 }, 0.5);
      timeline.fromTo(
        this.ballState,
        { x: -this.ballSize * 2 },
        { x: this.spot.x, duration: 1.1, ease: "power2.out", onUpdate: this.drawBall },
        0.5,
      );
      timeline.fromTo(
        this.ballState,
        { hop: this.show * 0.5 },
        { hop: 0, duration: 1.1, ease: "bounce.out" },
        0.5,
      );
    });
  }

  select(index: number): void {
    this.finish();
    this.entered = true;
    if (this.open === index) {
      this.close();
      return;
    }
    const previous = this.open;
    this.open = index;
    this.callbacks.onOpen(index);
    this.run(
      (timeline) => {
        if (previous !== null) this.leave(timeline, previous);
        this.kick(timeline, index);
      },
      () => this.callbacks.onSettle(index),
    );
  }

  close(): void {
    this.finish();
    const previous = this.open;
    if (previous === null) return;
    this.open = null;
    this.callbacks.onOpen(null);
    this.callbacks.onSettle(null);
    this.run((timeline) => this.leave(timeline, previous));
  }

  random(): void {
    const others = this.goals.map((_, i) => i).filter((i) => i !== this.open);
    this.select(gsap.utils.random(others));
  }

  private all(name: string): HTMLElement[] {
    return [...this.root.querySelectorAll<HTMLElement>(`[data-beach="${name}"]`)];
  }

  private one(name: string): HTMLElement {
    return this.all(name)[0];
  }

  private finish(): void {
    this.timeline?.progress(1);
    this.timeline = null;
  }

  private run(build: (timeline: gsap.core.Timeline) => void, onDone?: () => void): void {
    this.context.add(() => {
      const timeline = gsap.timeline({ onComplete: onDone });
      this.timeline = timeline;
      build(timeline);
      if (this.still) this.finish();
    });
  }

  private center(element: HTMLElement): Point {
    const box = element.getBoundingClientRect();
    const frame = this.root.getBoundingClientRect();
    return { x: box.x + box.width / 2 - frame.x, y: box.y + box.height / 2 - frame.y };
  }

  private readonly measure = (): void => {
    this.finish();
    this.context.add(() => {
      this.show = this.goals[0].feet[0].offsetHeight;
      this.goals.forEach((goal, i) => {
        goal.ground = { x: goal.element.offsetLeft, y: goal.element.offsetTop };
        goal.depth = Number(getComputedStyle(goal.element).getPropertyValue("--depth"));
        goal.size = this.show * goal.depth;
        if (this.open === i) this.settle(goal);
        else this.plant(goal);
      });
      const holder = this.one("ball");
      this.spot = { x: holder.offsetLeft, y: holder.offsetTop };
      this.ballSize = this.one("ball-skin").offsetWidth;
      Object.assign(this.ballState, { ...this.spot, scale: 1, hop: 0 });
      Object.assign(this.lastBall, this.spot);
      this.ball.resize(this.ballSize);
      this.drawBall();
      gsap.set(holder, { autoAlpha: this.entered ? 1 : 0, zIndex: 8 });
    });
  };

  private plant(goal: Goal): void {
    const shown = this.entered ? 1 : 0;
    const layer = Math.round(goal.depth * 10);
    gsap.set([goal.clip, ...goal.mounds], { zIndex: layer });
    gsap.set(goal.clip, { clipPath: GROUND_CLIP });
    goal.feet.forEach((foot, side) => {
      const pose = planted(SIDES[side], goal.size);
      gsap.set(foot, {
        ...pose,
        y: this.entered ? pose.y : -this.show * 2.4,
        rotationY: 0,
        scale: goal.depth,
        transformPerspective: PERSPECTIVE,
      });
    });
    gsap.set(goal.mounds, { scale: shown });
    gsap.set(goal.shadows, { opacity: shown });
  }

  private landing(goal: Goal, side: number) {
    const center = this.center(this.one("landing"));
    return {
      x: center.x - goal.ground.x + SIDES[side] * FEET_GAP * this.show,
      y: center.y - goal.ground.y + SIDES[side] * -0.03 * this.show,
      rotation: REST_TILT,
    };
  }

  private settle(goal: Goal): void {
    gsap.set(goal.clip, { zIndex: 30 });
    gsap.set(goal.clip, { clipPath: NO_CLIP });
    goal.feet.forEach((foot, side) => {
      gsap.set(foot, { ...this.landing(goal, side), scale: 1, rotationY: 0 });
    });
    gsap.set(goal.shadows, { opacity: 0 });
  }

  private readonly drawBall = (): void => {
    const { x, y, scale, hop } = this.ballState;
    gsap.set(this.one("ball"), { x: x - this.spot.x, y: y - this.spot.y, scale });
    gsap.set(this.one("ball-body"), { y: -hop });
    gsap.set(this.one("ball-shadow"), {
      scale: 1 - Math.min(0.5, hop / this.show),
    });
    this.ball.roll(
      x - this.lastBall.x,
      (y - this.lastBall.y) * 1.6,
      (this.ballSize / 2) * Math.max(scale, 0.2),
    );
    Object.assign(this.lastBall, { x, y });
  };

  private puff(at: Point, size: number, color: "sand" | "water" = "sand"): gsap.core.Timeline {
    const pool = this.all("grain");
    const timeline = gsap.timeline();
    for (let i = 0; i < GRAINS_PER_PUFF; i++) {
      const grain = pool[this.nextGrain++ % pool.length];
      const reach = (i / (GRAINS_PER_PUFF - 1) - 0.5) * 2;
      const height = size * gsap.utils.random(0.2, 0.55) * (1.2 - Math.abs(reach) * 0.6);
      timeline
        .set(
          grain,
          {
            x: at.x,
            y: at.y,
            scale: (size / 200) * gsap.utils.random(0.6, 1.3),
            opacity: 1,
            backgroundColor: `var(--${color === "sand" ? "shade" : "foam"})`,
          },
          0,
        )
        .to(grain, { x: at.x + reach * size * 0.45, duration: 0.6, ease: "none" }, 0)
        .to(grain, { y: at.y - height, duration: 0.24, ease: "power2.out" }, 0)
        .to(grain, { y: at.y + size * 0.05, duration: 0.36, ease: "power2.in" }, 0.24)
        .to(grain, { opacity: 0, duration: 0.12 }, 0.48);
    }
    return timeline;
  }

  private dive(goal: Goal, from?: number): gsap.core.Timeline {
    const timeline = gsap.timeline();
    goal.feet.forEach((foot, side) => {
      const pose = planted(SIDES[side], goal.size);
      const start = side * 0.09;
      const hit = start + 0.38;
      const base = { x: goal.ground.x + pose.x, y: goal.ground.y };
      if (from !== undefined) timeline.set(foot, { ...pose, y: from }, 0);
      timeline
        .to(foot, { y: pose.y, duration: 0.38, ease: "power2.in" }, start)
        .to(goal.mounds[side], { scale: 1, duration: 0.4, ease: "back.out(2.5)" }, hit)
        .to(goal.shadows[side], { opacity: 1, duration: 0.2 }, hit)
        .add(this.puff(base, goal.size), hit)
        .fromTo(
          foot,
          { rotation: pose.rotation + 9 },
          { rotation: pose.rotation, duration: 0.6, ease: "elastic.out(1.2,0.35)" },
          hit,
        );
    });
    return timeline;
  }

  private leave(timeline: gsap.core.Timeline, index: number): void {
    const goal = this.goals[index];
    const above = -goal.size * 1.6;
    timeline
      .to(this.one("towel"), { clipPath: TOWEL.rolled, duration: 0.35 }, 0.1)
      .set(this.one("towel"), { visibility: "hidden" }, 0.45)
      .to(this.all("rest-shadow"), { opacity: 0, duration: 0.1 }, 0);
    goal.feet.forEach((foot, side) => {
      const pose = planted(SIDES[side], goal.size);
      timeline
        .to(foot, { x: pose.x, duration: 0.5, ease: "power1.inOut" }, 0)
        .to(foot, { y: above, scale: goal.depth, duration: 0.5, ease: "back.inOut(1.2)" }, 0)
        .to(foot, { rotation: pose.rotation, rotationY: -360, duration: 0.5 }, 0)
        .set(foot, { rotationY: 0 }, 0.5);
    });
    timeline
      .set(goal.clip, { zIndex: Math.round(goal.depth * 10) }, 0.5)
      .set(goal.clip, { clipPath: GROUND_CLIP }, 0.5)
      .add(this.dive(goal), 0.5);
  }

  private kick(timeline: gsap.core.Timeline, index: number): void {
    const goal = this.goals[index];
    const { spot, ballState: ball } = this;
    const holder = this.one("ball");
    const trail = this.one("trail");
    const target = goal.ground;
    const shore = this.one("sea").offsetHeight * 0.86;
    const arrive = goal.depth / FULL_DEPTH;
    const beyond =
      target.x + ((target.x - spot.x) / (spot.y - target.y)) * (target.y - shore) * 0.4;
    const passing = KICK.windup + KICK.roll;
    const wet = passing + KICK.escape;
    const length = Math.hypot(target.x - spot.x, target.y - spot.y);
    const angle = (Math.atan2(target.x - spot.x, spot.y - target.y) * 180) / Math.PI;
    const onUpdate = this.drawBall;

    timeline
      .set(holder, { autoAlpha: 1, zIndex: 8 }, 0)
      .set(trail, { height: length, rotation: angle, scaleY: 0, opacity: 1 }, 0)
      .to(ball, { ...spot, y: spot.y + this.ballSize * 0.18, duration: KICK.windup, onUpdate }, 0)
      .to(
        ball,
        { ...target, scale: arrive, duration: KICK.roll, ease: "power1.out", onUpdate },
        KICK.windup,
      )
      .to(trail, { scaleY: 1, duration: KICK.roll, ease: "power1.out" }, KICK.windup)
      .add(this.puff(spot, this.ballSize * 1.6), KICK.windup)
      .to(
        ball,
        { hop: this.ballSize * 0.55, duration: KICK.roll / 4, repeat: 1, yoyo: true },
        KICK.windup,
      )
      .to(
        ball,
        {
          hop: this.ballSize * 0.22,
          duration: KICK.roll / 5,
          ease: "power1.out",
          repeat: 1,
          yoyo: true,
        },
        KICK.windup + KICK.roll / 2,
      )
      .set(holder, { zIndex: 1 }, passing)
      .to(
        ball,
        { x: beyond, y: shore, scale: SEA_DEPTH, duration: KICK.escape, ease: "none", onUpdate },
        passing,
      )
      .add(this.puff({ x: beyond, y: shore }, this.show * 0.3, "water"), wet)
      .to(trail, { opacity: 0, duration: 0.8 }, passing + 0.4);

    this.cheer(timeline, passing);
    this.leap(timeline, goal, index, passing + 0.3);

    timeline.to(
      ball,
      { ...spot, scale: 1, duration: 0.9, ease: "power2.inOut", onUpdate },
      wet + 0.75,
    );
  }

  private cheer(timeline: gsap.core.Timeline, at: number): void {
    const word = this.one("cheer");
    timeline
      .set(word, { autoAlpha: 1 }, at)
      .fromTo(
        word.children,
        { yPercent: 60, scale: 0, rotation: () => gsap.utils.random(-30, 30) },
        {
          yPercent: 0,
          scale: 1,
          rotation: (i: number) => (i % 2 ? 5 : -5),
          duration: 0.45,
          ease: "back.out(2.4)",
          stagger: 0.05,
        },
        at,
      )
      .to(
        word.children,
        { yPercent: -40, scale: 0, duration: 0.25, ease: "back.in(2)", stagger: 0.03 },
        at + 0.75,
      )
      .set(word, { autoAlpha: 0 }, at + 1.15);
  }

  private leap(timeline: gsap.core.Timeline, goal: Goal, index: number, at: number): void {
    const towel = this.one("towel");
    const free = at + 0.36;
    const landed = free + 0.72;

    timeline
      .call(() => this.callbacks.onTowel(index), undefined, at)
      .set(towel, { visibility: "visible", clipPath: TOWEL.rolled }, free)
      .to(towel, { clipPath: TOWEL.spread, duration: 0.55, ease: "power3.out" }, free)
      .set(goal.clip, { clipPath: NO_CLIP }, free)
      .set(goal.clip, { zIndex: 30 }, free);

    goal.feet.forEach((foot, side) => {
      const pose = planted(SIDES[side], goal.size);
      const land = this.landing(goal, side);
      const late = side * 0.06;
      const apex = Math.min(pose.y - goal.size * 0.8, land.y) - this.show * 0.3;
      timeline
        .to(foot, { rotation: pose.rotation + 8, duration: 0.05, repeat: 3, yoyo: true }, at - 0.2)
        .to(foot, { y: pose.y + goal.size * 0.06, duration: 0.12, ease: "power2.out" }, at)
        .to(foot, { y: pose.y - goal.size * 0.8, duration: 0.2, ease: "power2.in" }, at + 0.12)
        .add(this.puff({ x: goal.ground.x + pose.x, y: goal.ground.y }, goal.size * 1.3), at + 0.18)
        .to(goal.mounds[side], { scale: 0.75, duration: 0.2 }, at + 0.18)
        .to(goal.shadows[side], { opacity: 0, duration: 0.15 }, at + 0.14)
        .to(foot, { x: land.x, duration: 0.72, ease: "sine.inOut" }, free + late)
        .to(foot, { y: apex, duration: 0.34, ease: "power2.out" }, free + late)
        .to(foot, { y: land.y, duration: 0.38, ease: "power2.in" }, free + late + 0.34)
        .to(foot, { rotationY: 360, duration: 0.72, ease: "none" }, free + late)
        .to(foot, { scale: 1.12, duration: 0.5, ease: "power1.out" }, free + late)
        .to(foot, { rotation: land.rotation, duration: 0.72 }, free + late)
        .set(foot, { rotationY: 0 }, landed + late)
        .to(foot, { scale: 1, duration: 0.22, ease: "power2.in" }, landed + late - 0.22)
        .fromTo(
          foot,
          { scale: 0.94 },
          { scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: false },
          landed + late,
        );
    });
    timeline.to(this.all("rest-shadow"), { opacity: 1, duration: 0.12 }, landed - 0.06);
  }
}
