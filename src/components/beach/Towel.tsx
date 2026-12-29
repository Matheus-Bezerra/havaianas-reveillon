import type { CSSProperties, RefObject } from "react";
import { BEACH, type BeachPair } from "@/data/beach";
import { EXTERNAL } from "@/data/links";
import { FOOT_RATIO, REST_TILT, SIDES, SOLE_SHAPES } from "@/lib/beach/goal";

const EDGES = ["right-full", "left-full"] as const;
const STRIPES = ["top-2.5 h-3", "top-7 h-1", "bottom-2.5 h-3", "bottom-7 h-1"] as const;

type TowelProps = {
  pair: BeachPair;
  title: RefObject<HTMLHeadingElement | null>;
  onClose: () => void;
};

export function Towel({ pair, title, onClose }: TowelProps) {
  const { bg, stripe, fg } = pair.towel;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 grid translate-y-[3%] place-items-center dk:translate-y-[2%] short:translate-y-[8%]">
      <div
        id="canga"
        data-beach="towel"
        role="group"
        aria-labelledby="canga-titulo"
        className="pointer-events-auto invisible relative flex w-[min(86vw,24rem)] -rotate-2 flex-col items-center bg-(--towel) px-5 py-10 text-(--ink) shadow-[0_10px_0_var(--shade)] dk:w-[min(62vw,58rem)] dk:flex-row dk:gap-[3vw] dk:px-[3vw] dk:py-14 short:w-[min(80vw,40rem)] short:flex-row short:gap-6 short:px-5 short:py-8"
        style={{ "--towel": bg, "--stripe": stripe, "--ink": fg } as CSSProperties}
      >
        {EDGES.map((edge) => (
          <span key={edge} aria-hidden className={`absolute inset-y-0 w-3 ${edge}`}>
            <span className="block h-full bg-[repeating-linear-gradient(180deg,var(--stripe)_0_4px,transparent_4px_9px)]" />
          </span>
        ))}
        {STRIPES.map((position) => (
          <span
            key={position}
            aria-hidden
            className={`absolute inset-x-0 bg-(--stripe) ${position}`}
          />
        ))}
        <div
          data-beach="landing"
          aria-hidden
          className="relative h-(--show) w-[calc(var(--show)*0.86)] shrink-0"
        >
          {SIDES.map((side, i) => (
            <div
              key={side}
              data-beach="rest-shadow"
              className="absolute inset-y-0 left-1/2 opacity-0"
              style={{ width: `calc(var(--show) * ${FOOT_RATIO})` }}
            >
              <div
                className="h-full w-full bg-[rgb(7_22_43/0.28)]"
                style={{
                  clipPath: SOLE_SHAPES[i],
                  transform: `translate(${side * 50 - 44}%, ${side * -3 + 4}%) rotate(${REST_TILT}deg)`,
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-col items-center gap-3 text-center dk:mt-0 dk:items-start dk:gap-5 dk:text-left short:mt-0 short:items-start short:gap-2 short:text-left">
          <h3 ref={title} id="canga-titulo" tabIndex={-1} className="outline-none">
            <span className="block text-sm font-bold dk:text-base">{pair.product}</span>
            <span className="block font-display text-[clamp(2rem,4.6vw,4.75rem)] leading-[0.95] short:text-[9svh]">
              {pair.colorName}
            </span>
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <a
              href={pair.href}
              {...EXTERNAL}
              aria-label={`${BEACH.buy}: ${pair.product} ${pair.colorName}, ${BEACH.buyNote}`}
              className="flex min-h-12 items-center gap-2 rounded-pill bg-(--ink) px-7 py-3 font-extrabold text-(--towel) outline-(--ink) transition-transform duration-300 ease-out-expo active:scale-95 hover-mouse:hover:scale-105"
            >
              {BEACH.buy}
              <span aria-hidden>↗</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 text-sm font-bold underline underline-offset-4 outline-(--ink)"
            >
              {BEACH.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
