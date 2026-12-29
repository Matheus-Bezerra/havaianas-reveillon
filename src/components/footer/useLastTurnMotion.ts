"use client";

import type { RefObject } from "react";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

const RELAY = { hop: 14, spread: 0.11, fall: 0.6, beg: 0.55 } as const;

const JUMP = { crouch: 0.14, up: 0.4, down: 0.32 } as const;
const INTRO_BEG = { from: 0.5, seconds: 0.9 } as const;

type Slot = { box: HTMLElement; flip: HTMLElement };

function hop(tl: gsap.core.Timeline, { box }: Slot, at: number, height: number, tilt: number) {
  tl.to(
    box,
    {
      keyframes: { yPercent: [0, -height, 0, -height * 0.25, 0], easeEach: "sine.inOut" },
      duration: 0.7,
    },
    at,
  ).to(box, { keyframes: { rotation: [0, tilt, 0], easeEach: "sine.inOut" }, duration: 0.4 }, at);
}

function fallTurned(tl: gsap.core.Timeline, { box, flip }: Slot, at: number, seconds: number) {
  tl.set(box, { zIndex: 10 }, at)
    .to(
      box,
      {
        keyframes: { yPercent: [0, -26, 0], scale: [1, 1.1, 1], easeEach: "sine.inOut" },
        duration: seconds,
      },
      at,
    )
    .fromTo(
      flip,
      { rotationY: 0 },
      { rotationY: 180, duration: seconds, ease: "sine.inOut", immediateRender: false },
      at,
    );
}

function turnBack(
  tl: gsap.core.Timeline,
  { box, flip }: Slot,
  at: number,
  seconds: number,
): number {
  const jump = at + seconds + JUMP.crouch;
  const land = jump + JUMP.up + JUMP.down;
  tl.set(box, { zIndex: 10 }, at)
    .to(box, { keyframes: { rotation: [0, -8, 7, -5, 3, 0] }, duration: seconds, ease: "none" }, at)
    .to(box, { scaleY: 0.94, duration: JUMP.crouch, ease: "power2.in" }, at + seconds)
    .to(
      box,
      { yPercent: -34, scaleX: 1.18, scaleY: 1.18, duration: JUMP.up, ease: "power2.out" },
      jump,
    )
    .fromTo(
      flip,
      { rotationY: 180 },
      {
        rotationY: 360,
        duration: JUMP.up + JUMP.down,
        ease: "sine.inOut",
        immediateRender: false,
      },
      jump,
    )
    .to(
      box,
      { yPercent: 0, scaleX: 1, scaleY: 1, duration: JUMP.down, ease: "power2.in" },
      jump + JUMP.up,
    )
    .to(
      box,
      {
        keyframes: { scaleX: [1, 1.08, 0.98, 1], scaleY: [1, 0.92, 1.03, 1] },
        duration: 0.3,
        ease: "none",
      },
      land,
    )
    .set(box, { zIndex: 0 }, land + 0.3);
  return land;
}

function buildRelay(slots: Slot[], turning: number[]): gsap.core.Timeline {
  const tl = gsap.timeline({ repeat: -1 });
  const middle = (turning.length - 1) / 2;
  let land = 0;
  let last = turning[middle];

  turning.forEach((_, turn) => {
    const next = turning[(middle + (turn + 1) * 2) % turning.length];
    const from = last;
    const start = land;
    const reached = start + Math.abs(next - from) * RELAY.spread;
    slots.forEach((slot, i) => {
      if (i === from || i === next) return;
      hop(tl, slot, start + Math.abs(i - from) * RELAY.spread, RELAY.hop, i < from ? -6 : 6);
    });
    fallTurned(tl, slots[next], reached, RELAY.fall);
    land = turnBack(tl, slots[next], reached + RELAY.fall, RELAY.beg);
    last = next;
  });

  return tl.set({}, {}, land);
}

export function useLastTurnMotion(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const pick = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (context) => {
        const { motion, desktop } = context.conditions as Record<string, boolean>;
        if (!motion) return;
        const slots = pick<HTMLElement>("[data-turn=slot]")
          .filter((box) => box.offsetParent !== null)
          .map((box) => ({ box, flip: box.firstElementChild as HTMLElement }));
        const places = slots.map((_, i) => i);
        const turning = desktop ? places : places.slice(1, -1);
        const first = slots[(slots.length - 1) / 2];
        const [before] = pick("[data-turn=before]");
        const [after] = pick("[data-turn=after]");

        gsap.set(first.flip, { rotationY: 180 });
        const tl = gsap
          .timeline({ paused: true })
          .fromTo(
            before,
            { autoAlpha: 0, scale: 0.6, rotation: -5 },
            { autoAlpha: 1, scale: 1, rotation: -2, duration: 0.6, ease: "back.out(2.4)" },
            0,
          );
        const land = turnBack(tl, first, INTRO_BEG.from, INTRO_BEG.seconds);
        tl.to(before, { autoAlpha: 0, scale: 0.8, duration: 0.16, ease: "power2.in" }, land - 0.12)
          .fromTo(
            after,
            { autoAlpha: 0, scale: 0.6, rotation: 4 },
            { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2.4)" },
            land,
          )
          .add(buildRelay(slots, turning), land);

        ScrollTrigger.create({
          trigger: first.box,
          start: "center 78%",
          onEnter: () => tl.play(),
        });
        ScrollTrigger.create({
          trigger: first.box,
          start: "top bottom",
          onLeaveBack: () => tl.pause(0),
        });
      });
    },
    { scope: root },
  );
}
