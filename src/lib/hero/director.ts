import type { HeroSide } from "@/data/hero";
import { gsap } from "@/lib/gsap";
import type { Actor } from "./actor";
import { burstShape } from "./burst";
import { restingPose } from "./framing";

type Phase = "waiting" | "busy" | "down" | "up";

const BURST = { seconds: 0.75, lead: 0.07, x: 0.5, y: 0.3, reach: 2 } as const;
const PARALLAX = { back: 14, front: 34 } as const;
const HIT_AT = 0.8;
const SETTLE = 0.14;
const STILL_ENOUGH = 0.0005;
const FLIGHT = { seconds: 1.7, hang: 0.45, approach: 0.6, reveal: 0.45 } as const;
const STRIKER = {
  wide: { center: 0.45, slipper: 0.54, size: 0.6 },
  tall: { center: 0.4, slipper: 0.52, size: 0.55 },
} as const;

const slowMiddle = (p: number) => p + (FLIGHT.hang * Math.sin(p * Math.PI * 2)) / (Math.PI * 2);

export class HeroDirector {
  private phase: Phase = "waiting";
  private readonly pointer = { x: 0, y: 0 };
  private readonly drift = { x: 0, y: 0 };
  private readonly find: (name: string) => HTMLElement[];
  private readonly layers: readonly { element: HTMLElement; far: number }[];
  private readonly context = gsap.context(() => undefined);
  private destroyed = false;

  constructor(
    private readonly root: HTMLElement,
    private readonly actor: Actor,
    private readonly onSide: (side: HeroSide) => void,
    private readonly onRest: () => void,
  ) {
    this.find = (name) => [...root.querySelectorAll<HTMLElement>(`[data-hero="${name}"]`)];
    this.layers = (["back", "front"] as const).flatMap((depth) =>
      this.find(`flyers-${depth}`).map((element) => ({ element, far: PARALLAX[depth] })),
    );
    Object.assign(this.actor, { turn: 0, lift: 0, twist: 0, bend: 0 });
    this.measure();
    window.addEventListener("resize", this.measure);
    window.addEventListener("pointermove", this.follow, { passive: true });
    gsap.ticker.add(this.tick);
  }

  destroy(): void {
    this.destroyed = true;
    window.removeEventListener("resize", this.measure);
    window.removeEventListener("pointermove", this.follow);
    gsap.ticker.remove(this.tick);
    gsap.killTweensOf([this.actor, this.actor.pose]);
    this.context.revert();
  }

  start(): void {
    if (this.phase !== "waiting") return;
    this.phase = "busy";
    const [standIn] = this.find("stand-in");
    const landing = standIn?.firstElementChild?.getAnimations()[0]?.finished;
    void Promise.resolve(landing).then(() => {
      if (!this.destroyed) this.swap();
    });
  }

  private swap(): void {
    const [wobble] = this.find("wobble");
    const lean = wobble ? new DOMMatrix(getComputedStyle(wobble).transform) : new DOMMatrix();
    const angle = (Math.atan2(lean.b, lean.a) * 180) / Math.PI;
    this.context.add(() => {
      gsap
        .timeline({ onComplete: () => this.play() })
        .set(this.find("wobble"), { animation: "none", rotation: angle })
        .to(this.find("wobble"), { rotation: 0, duration: SETTLE, ease: "power2.out" })
        .set(this.find("slipper"), { opacity: 1 })
        .set(this.find("stand-in"), { autoAlpha: 0 }, "+=0.05");
    });
  }

  private letters(side: HeroSide): SVGPathElement[] {
    return [...this.root.querySelectorAll<SVGPathElement>(`[data-hero="board-${side}"] path`)];
  }

  private readonly measure = (): void => {
    const { clientWidth, clientHeight } = this.root;
    this.actor.aspect = clientWidth / clientHeight;
    const side = this.phase === "up" ? "after" : "before";
    if (this.phase !== "busy") {
      Object.assign(this.actor.pose, restingPose(side, this.actor.aspect));
    }
  };

  private readonly follow = (event: PointerEvent): void => {
    if (event.pointerType !== "mouse") return;
    this.pointer.x = event.clientX / window.innerWidth - 0.5;
    this.pointer.y = event.clientY / window.innerHeight - 0.5;
  };

  private readonly tick = (): void => {
    const gapX = this.pointer.x - this.drift.x;
    const gapY = this.pointer.y - this.drift.y;
    if (Math.abs(gapX) < STILL_ENOUGH && Math.abs(gapY) < STILL_ENOUGH) return;
    this.drift.x += gapX * 0.06;
    this.drift.y += gapY * 0.06;
    for (const { element, far } of this.layers) {
      element.style.transform = `translate3d(${-this.drift.x * far}px, ${-this.drift.y * far}px, 0)`;
    }
  };

  private play(): void {
    this.phase = "busy";
    const { actor, root } = this;
    Object.assign(actor, { turn: 0, lift: 0, twist: 0, bend: 0 });
    Object.assign(actor.pose, restingPose("before", actor.aspect));

    const width = root.clientWidth;
    const height = root.clientHeight;
    const frame = actor.aspect >= 1 ? STRIKER.wide : STRIKER.tall;
    const slipper = height * frame.slipper;
    const size = slipper * frame.size;
    const hit = {
      x: width / 2 - slipper * 0.14 - size * 0.4,
      y: height * frame.center + slipper * 0.3 - size / 2,
    };
    const flight = { time: 0 };

    this.context.add(() => {
      const striker = this.find("striker");
      gsap.set(striker, { height: size, autoAlpha: 0 });
      gsap
        .timeline()
        .to(
          this.find("caption"),
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "expo.out" },
          0.25,
        )
        .set(striker, { autoAlpha: 1 }, HIT_AT - FLIGHT.approach)
        .fromTo(
          striker,
          { x: -size * 1.5, rotation: -520 },
          { x: hit.x, rotation: 40, duration: FLIGHT.approach, ease: "none" },
          HIT_AT - FLIGHT.approach,
        )
        .fromTo(
          striker,
          { y: hit.y - height * 0.1 },
          { y: hit.y, duration: FLIGHT.approach, ease: "power2.in" },
          HIT_AT - FLIGHT.approach,
        )
        .add("hit", HIT_AT)
        .add(() => this.slam(), "hit")
        .to(striker, { x: -size * 2, rotation: -320, duration: 0.7, ease: "power1.out" }, "hit")
        .to(striker, { y: height + size, duration: 0.7, ease: "back.in(2)" }, "hit")
        .to(this.find("caption"), { opacity: 0, y: 24, duration: 0.3 }, "hit+=0.1")
        .to(
          flight,
          {
            time: 1,
            duration: FLIGHT.seconds,
            ease: "none",
            onUpdate: () => {
              actor.turn = slowMiddle(flight.time);
              actor.lift = Math.sin(Math.PI * flight.time) ** 0.6 || 0;
              actor.twist = Math.sin(flight.time * 26) * 0.3 * (1 - flight.time);
            },
          },
          "hit",
        )
        .add(() => this.celebrate(), `hit+=${FLIGHT.seconds * FLIGHT.reveal}`)
        .add(() => this.touchDown(), `hit+=${FLIGHT.seconds}`);
    });
  }

  private slam(): void {
    this.context.add(() => {
      gsap.fromTo(
        this.actor,
        { bend: -0.16 },
        { bend: 0, duration: 0.9, ease: "elastic.out(1.2, 0.25)" },
      );
      gsap.to(this.find("shaker"), {
        keyframes: {
          x: [0, -20, 16, -11, 7, -3, 0],
          y: [0, 16, -12, 8, -5, 2, 0],
          rotation: [0, -0.7, 0.55, -0.35, 0.2, 0, 0],
        },
        duration: 0.5,
        ease: "none",
      });
    });
  }

  private touchDown(): void {
    const { actor } = this;
    this.phase = "up";
    Object.assign(actor.pose, restingPose("after", actor.aspect));
    Object.assign(actor, { turn: 0, lift: 0, twist: 0 });
    this.slam();
    this.context.add(() => {
      gsap
        .timeline({ onComplete: this.onRest })
        .to(actor.pose, { z: -0.3, duration: 0.1, ease: "power2.out" })
        .to(actor.pose, { z: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
    });
  }

  private celebrate(): void {
    const { root } = this;
    this.slam();
    const width = root.clientWidth;
    const height = root.clientHeight;
    const middle = { x: width * BURST.x, y: height * BURST.y };
    const reach = Math.hypot(width, height) * 0.5 * BURST.reach;
    const [flash] = this.find("flash");
    const [after] = this.find("layer-after");
    const open = (layer: HTMLElement, progress: number) => {
      layer.style.clipPath = burstShape(progress, reach, middle.x, middle.y);
    };
    open(after, 0);
    open(flash, 0);
    this.onSide("after");

    const stage = root.getBoundingClientRect();
    const offsets = new Map(
      [...this.find("flyer-before"), ...this.find("flyer-after")].map((flyer) => {
        const box = flyer.getBoundingClientRect();
        const x = box.left + box.width / 2 - stage.left - middle.x;
        const y = box.top + box.height / 2 - stage.top - middle.y;
        return [flyer, { x, y }] as const;
      }),
    );
    const outward = (flyer: HTMLElement) => offsets.get(flyer) ?? { x: 0, y: 0 };

    this.context.add(() => {
      const flood = { flash: 0, after: 0 };
      gsap
        .timeline({
          onComplete: () => {
            after.style.clipPath = "";
          },
        })
        .set(flash, { autoAlpha: 1 }, 0)
        .to(
          flood,
          {
            flash: 1,
            duration: BURST.seconds,
            ease: "power2.out",
            onUpdate: () => open(flash, flood.flash),
          },
          0,
        )
        .to(
          flood,
          {
            after: 1,
            duration: BURST.seconds,
            ease: "power2.out",
            onUpdate: () => open(after, flood.after),
          },
          BURST.lead,
        )
        .set(flash, { autoAlpha: 0 })
        .to(
          this.find("flyer-before"),
          {
            x: (_, flyer: HTMLElement) => outward(flyer).x * 1.3,
            y: (_, flyer: HTMLElement) => outward(flyer).y * 1.3,
            rotation: (i) => (i % 2 ? 120 : -120),
            scale: 1.8,
            duration: 0.6,
            ease: "power2.in",
          },
          0,
        )
        .set(this.find("flyer-before"), { display: "none" }, 0.6)
        .fromTo(
          this.find("flyer-after"),
          {
            opacity: 1,
            x: (_, flyer: HTMLElement) => -outward(flyer).x,
            y: (_, flyer: HTMLElement) => -outward(flyer).y,
            rotation: (i) => (i % 2 ? 260 : -260),
            scale: 0.15,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            duration: 1.25,
            stagger: 0.035,
            ease: "expo.out",
          },
          0.04,
        )
        .fromTo(
          this.letters("after"),
          { scale: 0.4, transformOrigin: "50% 60%" },
          { scale: 1, duration: 0.85, stagger: 0.022, ease: "elastic.out(1, 0.5)" },
          0.1,
        )
        .fromTo(
          this.find("words-after"),
          { scale: 0.3, y: 60 },
          { scale: 1, y: 0, duration: 0.9, stagger: 0.09, ease: "elastic.out(1, 0.55)" },
          0.24,
        )
        .fromTo(
          this.find("caption"),
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "expo.out" },
          0.75,
        );
    });
  }
}
