"use client";

import { useRef, type RefObject } from "react";
import { WALKERS } from "@/data/audience";
import { layTrail, type Print } from "@/lib/footprints/trail";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

const { clamp } = gsap.utils;
const WALK = { every: 0.1235, lasts: 0.31 } as const;
const LAND = 0.072;
const WAVE = { at: 0.694, seconds: 1.5, back: 0.9, turn: 0.5 } as const;
const PRESS = 0.12;

const popOut = gsap.parseEase("back.out(2)");
const glide = gsap.parseEase("sine.out");
const share = (value: number, from: number, to: number) =>
  clamp(0, 1, (value - from) / (to - from));

type Part = "print" | "spot" | "pair" | "name" | "open";

export function useFootprintMotion(root: RefObject<HTMLElement | null>) {
  const trigger = useRef<ScrollTrigger | null>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const pick = gsap.utils.selector(section);
      const [stage, dusk, wave, wet] = ["stage", "dusk", "wave", "wet"].map(
        (name) => pick<HTMLElement>(`[data-steps=${name}]`)[0],
      );
      const walkers = pick<HTMLElement>("[data-steps=walker]").map((link, i) => {
        const part = (name: Part) =>
          gsap.utils.selector(link)<HTMLElement>(`[data-steps=${name}]`)[0];
        return {
          link,
          data: WALKERS[i],
          prints: pick<HTMLElement>(`[data-trail=${WALKERS[i].id}] > [data-steps=print]`),
          spot: part("spot"),
          pair: part("pair"),
          name: part("name"),
          open: part("open"),
          trail: [] as Print[],
        };
      });
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, reduced: MQ.reduced, desktop: MQ.desktop }, (context) => {
        const { motion, desktop } = context.conditions as Record<string, boolean>;
        const state = { progress: motion ? 0 : 1 };
        const sea = { tide: 0 };
        let flooded = false;

        const measure = () => {
          const box = stage.getBoundingClientRect();
          const unit = parseFloat(getComputedStyle(walkers[0].spot).height) / WALKERS[0].size;
          walkers.forEach((walker) => {
            const { data, spot, prints } = walker;
            const target = spot.getBoundingClientRect();
            const route = desktop ? data.wideRoute : data.tallRoute;
            const [from, leave, arrive] = route.map(({ x, y }) => ({
              x: (x / 100) * box.width,
              y: (y / 100) * box.height,
            }));
            const end = {
              x: target.left - box.left + target.width / 2,
              y: target.top - box.top + target.height / 2,
            };
            const foot = unit * data.foot;
            walker.trail = layTrail({
              path: [from, leave, arrive, end],
              foot,
              wobble: data.wobble,
              people: data.people,
            });
            prints.forEach((print) => {
              print.style.height = `${foot}px`;
            });
          });
        };

        const render = () => {
          const at = state.progress;
          const { tide } = sea;
          const washed = motion && tide >= WAVE.turn;
          const rise = tide < WAVE.turn ? tide / WAVE.turn : (1 - tide) / (1 - WAVE.turn);
          walkers.forEach(({ link, prints, pair, name, open, trail }, i) => {
            const start = i * WALK.every;
            const walked = motion ? share(at, start, start + WALK.lasts) : 1;
            prints.forEach((print, n) => {
              const mark = trail[n];
              const pressed = mark
                ? share(
                    walked,
                    (n / trail.length) * (1 - PRESS),
                    (n / trail.length) * (1 - PRESS) + PRESS,
                  )
                : 0;
              const visible = pressed > 0 && !washed;
              print.style.visibility = visible ? "visible" : "hidden";
              if (!mark || !visible) return;
              print.style.opacity = `${pressed}`;
              print.style.transform = `translate(${mark.x}px,${mark.y}px) translate(-50%,-50%) rotate(${mark.angle}deg) scale(${(mark.left ? -1 : 1) * (1.35 - 0.35 * pressed)},${1.35 - 0.35 * pressed})`;
            });
            if (!motion) return;
            const land = share(at, start + WALK.lasts - LAND / 2, start + WALK.lasts + LAND / 2);
            const drop = popOut(land);
            const float = Math.sin(rise * Math.PI * 2 + i) * rise;
            pair.style.opacity = `${clamp(0, 1, land * 3)}`;
            pair.style.transform = `translateY(${float * 10}px) scale(${1.5 - 0.5 * drop}) rotate(${(1 - drop) * 14 + float * 4}deg)`;
            name.style.opacity = `${clamp(0, 1, land * 2)}`;
            name.style.transform = `translateY(${(1 - drop) * 60}%)`;
            const shown = share(tide, 0.3 + i * 0.04, 0.46 + i * 0.04);
            open.style.opacity = `${shown}`;
            open.style.transform = `scale(${0.7 + 0.3 * popOut(shown)})`;
            link.style.pointerEvents = land > 0.5 ? "" : "none";
          });
          if (!motion) return;
          dusk.style.opacity = `${share(at, 0.1, 0.79)}`;
          wave.style.visibility = tide > 0 && tide < 1 ? "visible" : "hidden";
          wave.style.transform = `translate3d(0,${(glide(rise) - 1) * 100}%,0)`;
          wet.style.opacity = washed ? `${rise * 0.5}` : "0";
        };

        const advance = () => {
          const reached = state.progress >= WAVE.at;
          if (reached !== flooded) {
            flooded = reached;
            gsap.to(sea, {
              tide: reached ? 1 : 0,
              duration: reached ? WAVE.seconds : WAVE.back,
              ease: "none",
              overwrite: true,
              onUpdate: render,
            });
          }
          render();
        };

        const refresh = () => {
          measure();
          render();
        };

        refresh();
        if (!motion) {
          const watcher = new ResizeObserver(refresh);
          watcher.observe(stage);
          return () => watcher.disconnect();
        }

        const tween = gsap.to(state, {
          progress: 1,
          ease: "none",
          onUpdate: advance,
          scrollTrigger: {
            trigger: section,
            start: "top 30%",
            end: "bottom bottom",
            scrub: 0.4,
            onRefresh: refresh,
          },
        });
        trigger.current = tween.scrollTrigger ?? null;

        return () => {
          trigger.current = null;
          gsap.killTweensOf(sea);
          [
            dusk,
            wave,
            wet,
            ...walkers.flatMap(({ link, pair, name, open }) => [link, pair, name, open]),
          ].forEach(({ style }) => {
            style.opacity = "";
            style.transform = "";
            style.visibility = "";
            style.pointerEvents = "";
          });
        };
      });
    },
    { scope: root },
  );

  return () => {
    const active = trigger.current;
    if (active && active.progress < 1) window.scrollTo({ top: active.end, behavior: "instant" });
  };
}
