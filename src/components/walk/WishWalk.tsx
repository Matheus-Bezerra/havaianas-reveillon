"use client";

import { useRef, useState, type CSSProperties } from "react";
import { WaveEdge } from "@/components/sea/WaveEdge";
import { WALK, WALK_COLORS } from "@/data/walk";
import { WISHES } from "@/data/wishes";
import { useDragSlides } from "./useDragSlides";
import { useWalkMotion } from "./useWalkMotion";
import { WishSlide } from "./WishSlide";

export function WishWalk() {
  const root = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const goTo = useWalkMotion(root, setCurrent);
  const drag = useDragSlides((step) => {
    const index = current + step;
    if (WISHES[index]) goTo(index, WISHES.length);
  });

  return (
    <section
      ref={root}
      aria-labelledby="desejos"
      className="relative z-10 mt-14 bg-(--water) select-none motion-safe:h-[calc(210svh+100lvh)]"
      style={{ "--water": WALK_COLORS[WISHES[0].id].bg } as CSSProperties}
    >
      <WaveEdge />
      <h2 id="desejos" className="sr-only">
        {WALK.title}
      </h2>
      <div
        data-walk="stage"
        {...drag}
        className="touch-pan-y overflow-clip motion-safe:sticky motion-safe:top-0 motion-safe:h-lvh motion-safe:min-h-[30rem] motion-safe:cursor-grab motion-safe:active:cursor-grabbing short:motion-safe:min-h-0"
      >
        {WISHES.map((wish, i) => (
          <WishSlide
            key={wish.id}
            wish={wish}
            first={i === 0}
            onFocus={() => goTo(i, WISHES.length)}
          />
        ))}
      </div>
    </section>
  );
}
