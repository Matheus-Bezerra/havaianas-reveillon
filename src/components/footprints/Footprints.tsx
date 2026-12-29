"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { Shore } from "@/components/beach/Shore";
import { AUDIENCE, DUSK_COLORS, WALKERS } from "@/data/audience";
import { BEACH_COLORS } from "@/data/beach";
import { AUDIENCE_IMAGES } from "@/data/images";
import { EXTERNAL } from "@/data/links";
import { MAX_STEPS } from "@/lib/footprints/trail";
import { Barefoot, BarefootShape } from "./Barefoot";
import { SandTexture } from "./SandTexture";
import { useFootprintMotion } from "./useFootprintMotion";

const palette = {
  "--sand": BEACH_COLORS.sand,
  "--dusk": DUSK_COLORS.sand,
  "--water": DUSK_COLORS.water,
  "--foam": DUSK_COLORS.foam,
  "--wet": DUSK_COLORS.wet,
} as CSSProperties;

export function Footprints() {
  const root = useRef<HTMLElement>(null);
  const showAll = useFootprintMotion(root);

  return (
    <section
      ref={root}
      id={AUDIENCE.id}
      aria-labelledby="publicos-titulo"
      className="relative z-10 bg-(--sand) text-night motion-safe:h-[calc(231svh+100lvh)]"
      style={palette}
    >
      <div className="overflow-clip motion-safe:sticky motion-safe:top-0 motion-safe:h-lvh motion-safe:min-h-[38rem] short:motion-safe:min-h-0">
        <div
          data-steps="dusk"
          aria-hidden
          className="absolute inset-0 bg-(--dusk) motion-reduce:bg-linear-to-b motion-reduce:from-(--sand) motion-reduce:to-(--dusk)"
        >
          <SandTexture />
        </div>
        <div
          data-steps="stage"
          className="relative h-svh min-h-[38rem] [--pair:min(21svh,46vw)] dk:[--pair:min(40svh,23vw)] short:min-h-0 short:[--pair:min(34svh,18vw)]"
        >
          <div data-steps="wet" aria-hidden className="absolute inset-0 bg-(--wet) opacity-0" />
          <BarefootShape />
          {WALKERS.map(({ id, people }) => (
            <div
              key={id}
              data-trail={id}
              aria-hidden
              className="pointer-events-none absolute inset-0"
            >
              {Array.from({ length: MAX_STEPS * people }, (_, i) => (
                <Barefoot key={i} />
              ))}
            </div>
          ))}
          <div
            data-steps="wave"
            aria-hidden
            className="pointer-events-none invisible absolute inset-x-0 top-0 h-[125%] will-change-transform"
          >
            <Shore className="top-0 h-[calc(100%-70px)]" />
          </div>
          <div className="pointer-events-none absolute inset-x-(--gutter) top-[4%] text-center dk:top-[6%]">
            <h2
              id="publicos-titulo"
              className="font-display text-[clamp(2.4rem,6.4vw,6.5rem)] leading-display"
            >
              {AUDIENCE.title}
            </h2>
            <p className="mt-2 font-semibold dk:text-lead">{AUDIENCE.lead}</p>
          </div>
          <ul>
            {WALKERS.map(({ id, label, href, size, wide, tall }) => {
              const image = AUDIENCE_IMAGES[id];
              return (
                <li
                  key={id}
                  className="absolute top-(--tall-y) left-(--tall-x) w-max -translate-1/2 spread:top-(--wide-y) spread:left-(--wide-x)"
                  style={
                    {
                      "--wide-x": `${wide.x}%`,
                      "--wide-y": `${wide.y}%`,
                      "--tall-x": `${tall.x}%`,
                      "--tall-y": `${tall.y}%`,
                    } as CSSProperties
                  }
                >
                  <a
                    data-steps="walker"
                    href={href}
                    {...EXTERNAL}
                    aria-label={`${label}: ${AUDIENCE.open}, ${AUDIENCE.openNote}`}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) showAll();
                    }}
                    className="group flex flex-col items-center rounded-3xl outline-night"
                  >
                    <span
                      data-steps="name"
                      className="font-display text-[min(8.4vw,4.4svh)] leading-none dk:text-[min(4vw,7svh)] short:text-[7svh]"
                    >
                      {label}
                    </span>
                    <span className="my-1 flex h-(--pair) items-center dk:my-3 short:my-1">
                      <span
                        data-steps="spot"
                        className="block"
                        style={{ height: `calc(var(--pair) * ${size})` }}
                      >
                        <span data-steps="pair" className="block h-full will-change-transform">
                          <Image
                            {...image}
                            alt=""
                            sizes="(min-width: 900px) 24vw, 46vw"
                            draggable={false}
                            className="h-full w-auto max-w-none drop-shadow-[8px_10px_0_rgb(7_22_43/0.28)] transition-transform duration-500 ease-out-expo group-active:scale-95 hover-mouse:group-hover:scale-105 hover-mouse:group-hover:-rotate-4"
                          />
                        </span>
                      </span>
                    </span>
                    <span
                      data-steps="open"
                      className="flex min-h-10 max-w-[42vw] items-center justify-center gap-2 rounded-3xl bg-night px-[min(1.25rem,4vw)] py-1 text-center text-sm font-extrabold text-foam dk:min-h-12 dk:px-6 dk:text-base short:min-h-11 short:max-w-[22vw] short:text-sm"
                    >
                      {AUDIENCE.open}
                      <span aria-hidden>↗</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
