"use client";

import { useRef, type RefObject } from "react";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { gait, heading, slideAt } from "@/lib/walk/gait";

const { clamp } = gsap.utils;
const TOLERANCE = 0.06;

export function useWalkMotion(
  root: RefObject<HTMLElement | null>,
  onSlide: (index: number) => void,
) {
  const trigger = useRef<ScrollTrigger | null>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const pick = gsap.utils.selector(section);
      const stage = pick<HTMLElement>("[data-walk=stage]")[0];
      const slides = pick<HTMLElement>("[data-walk=slide]").map((element) => {
        const inner = gsap.utils.selector(element);
        return {
          element,
          texts: inner<HTMLElement>("[data-walk=text]"),
          pair: inner<HTMLElement>("[data-walk=pair]")[0],
          feet: inner<HTMLElement>("[data-walk=foot]"),
        };
      });
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, sideways: MQ.desktop }, (context) => {
        const { motion, sideways } = context.conditions as Record<string, boolean>;
        if (!motion) return;
        const state = { progress: 0 };
        let size = { travel: 0, length: 0, reach: 0 };
        let current = -1;
        let rest = 0;

        const measure = () => {
          const travel = sideways ? stage.clientWidth : stage.clientHeight;
          const length = slides[0].pair.offsetHeight;
          size = { travel, length, reach: travel / 2 + length };
        };

        const move = (x: number) =>
          sideways ? `translate3d(${x}px,0,0)` : `translate3d(0,${x}px,0)`;

        const render = () => {
          const at = slideAt(state.progress, slides.length);
          slides.forEach(({ element, texts, pair, feet }, i) => {
            const distance = i - at;
            const hidden = Math.abs(distance) >= 1;
            element.style.visibility = hidden ? "hidden" : "visible";
            if (hidden) {
              element.style.clipPath = "inset(100%)";
              return;
            }
            const cover = clamp(0, 1, distance) * 100;
            element.style.clipPath = sideways ? `inset(0 0 0 ${cover}%)` : `inset(${cover}% 0 0 0)`;
            const drift = distance * size.travel * (distance > 0 ? 1 : 0.35);
            texts.forEach((text) => {
              text.style.transform = move(drift);
            });
            const walked = distance * size.reach;
            pair.style.transform = `${move(walked)} rotate(${heading(distance, sideways)}deg)`;
            gait(-walked, size.length).forEach(({ shift, scale }, side) => {
              feet[side].style.transform = `translate3d(0,${shift}px,0) scale(${scale})`;
            });
          });
          const next = Math.round(at);
          if (next !== current) {
            current = next;
            onSlide(next);
          }
        };

        measure();
        render();
        const tween = gsap.to(state, {
          progress: 1,
          ease: "none",
          onUpdate: render,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.35,
            snap: {
              snapTo: (value) => {
                const steps = slides.length - 1;
                const position = value * steps;
                let target = rest;
                if (position > rest + TOLERANCE) target = Math.ceil(position - TOLERANCE);
                else if (position < rest - TOLERANCE) target = Math.floor(position + TOLERANCE);
                return clamp(0, steps, target) / steps;
              },
              duration: { min: 0.3, max: 0.9 },
              delay: 0.12,
              inertia: false,
              ease: "power2.inOut",
            },
            onUpdate: (self) => {
              const position = self.progress * (slides.length - 1);
              if (Math.abs(position - Math.round(position)) < TOLERANCE) {
                rest = Math.round(position);
              }
            },
            onRefresh: () => {
              measure();
              render();
            },
          },
        });
        trigger.current = tween.scrollTrigger ?? null;

        return () => {
          trigger.current = null;
          slides.forEach(({ element, texts, pair, feet }) => {
            element.style.visibility = "";
            element.style.clipPath = "";
            [...texts, pair, ...feet].forEach((part) => {
              part.style.transform = "";
            });
          });
        };
      });
    },
    { scope: root },
  );

  return (index: number, count: number) => {
    const active = trigger.current;
    if (!active) return;
    const top = active.start + ((active.end - active.start) * index) / (count - 1);
    window.scrollTo({ top, behavior: "smooth" });
  };
}
