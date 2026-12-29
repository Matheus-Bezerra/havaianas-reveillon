"use client";

import Image from "next/image";
import { useRef } from "react";
import { PAIR_IMAGES } from "@/data/images";
import { FOOTER, FOOTER_ROW } from "@/data/site";
import { useLastTurnMotion } from "./useLastTurnMotion";

const FACE = "h-full w-full max-w-none object-contain drop-shadow-[8px_10px_0_rgb(7_22_43/0.28)]";
const SIZES = "(min-width: 900px) 14vw, 22vw";

export function LastTurn() {
  const root = useRef<HTMLDivElement>(null);
  useLastTurnMotion(root);

  return (
    <div ref={root} className="relative flex flex-col items-center gap-10 dk:gap-12">
      <div className="grid px-(--gutter) text-center font-display text-[clamp(2.4rem,6.4vw,6.5rem)] leading-display *:[grid-area:1/1]">
        <p data-turn="before" aria-hidden className="invisible">
          {FOOTER.before}
        </p>
        <h2 data-turn="after">{FOOTER.after}</h2>
      </div>
      <div
        aria-hidden
        className="flex w-[calc(var(--tall)*1.74)] flex-wrap justify-center gap-x-[calc(var(--tall)*0.07)] gap-y-[calc(var(--tall)*0.09)] [--tall:min(28svh,52vw)] dk:w-auto dk:flex-nowrap dk:[--tall:min(44svh,30vw)] short:w-auto short:flex-nowrap short:[--tall:52svh]"
      >
        {FOOTER_ROW.map(({ image, wideOnly }) => {
          const { single } = PAIR_IMAGES[image];
          return (
            <div
              key={image}
              data-turn="slot"
              className={`relative h-(--tall) w-[calc(var(--tall)*0.38)] shrink-0 perspective-[1200px] ${wideOnly ? "short:max-dk:hidden" : ""}`}
            >
              <div className="h-full transform-3d">
                <div className="h-full backface-hidden">
                  <Image {...single} alt="" sizes={SIZES} className={FACE} />
                </div>
                <div className="absolute inset-0 rotate-y-180 backface-hidden">
                  <Image
                    {...single}
                    src={`/img/chinelo/solas/${image}.webp`}
                    alt=""
                    sizes={SIZES}
                    className={FACE}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
