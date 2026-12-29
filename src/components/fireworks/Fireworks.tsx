"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Mound } from "@/components/beach/Mound";
import { WaveEdge } from "@/components/sea/WaveEdge";
import { DUSK_COLORS } from "@/data/audience";
import { FIREWORKS, NIGHT_COLORS, NIGHT_SKY, WISH_SHOTS } from "@/data/fireworks";
import { PAIR_IMAGES } from "@/data/images";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import { WISHES } from "@/data/wishes";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { SOLE_SHAPES } from "@/lib/beach/goal";
import { FireworksDirector, type FireworkPhase } from "@/lib/fireworks/director";
import { LIGHT_SCREEN, lightTexture } from "@/lib/slipper/textures";
import { Seafront, seafrontColors } from "./Seafront";

const LABELS = Object.fromEntries(WISHES.map(({ id, label }) => [id, label]));
const STARS = Array.from({ length: 46 }, (_, i) => ({
  left: `${(i * 61.8 + 7) % 100}%`,
  top: `${(i * 37.3 + 5) % 92}%`,
  size: 2 + ((i * 7) % 3),
}));

const EDGES = [
  { color: "#9DA39F", shift: "5.5% 0.9%" },
  { color: "#1F8A4C", shift: "3.6% 0.6%" },
  { color: "#C9CDC8", shift: "2.2% 0.35%" },
] as const;

const EDGE = { "--water": NIGHT_SKY } as CSSProperties;

function spriteUrl({ image }: (typeof WISH_SHOTS)[number]): string {
  const { src, width, height } = PAIR_IMAGES[image].single;
  return getImageProps({ src, alt: "", width: 128, height: Math.round((128 * height) / width) })
    .props.src;
}

export function Fireworks() {
  const stage = useRef<HTMLDivElement>(null);
  const director = useRef<FireworksDirector | null>(null);
  const againButton = useRef<HTMLButtonElement>(null);
  const [shots, setShots] = useState(0);
  const [phase, setPhase] = useState<FireworkPhase>("night");
  const inView = useInView(stage, "-1px");
  const reduced = usePrefersReducedMotion();
  const done = phase === "done";

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const current = new FireworksDirector(element, reduced, WISH_SHOTS.map(spriteUrl), {
      onShot: setShots,
      onPhase: setPhase,
    });
    director.current = current;
    return () => {
      current.destroy();
      director.current = null;
      setShots(0);
      setPhase("night");
    };
  }, [reduced]);

  useEffect(() => {
    director.current?.setActive(inView);
  }, [inView, reduced]);

  useEffect(() => {
    if (done && document.activeElement?.matches("[data-fire=handle]")) {
      againButton.current?.focus({ preventScroll: true });
    }
  }, [done]);

  return (
    <section
      id={FIREWORKS.id}
      aria-labelledby="fogos-titulo"
      className="relative z-10 pt-14"
      style={{ background: DUSK_COLORS.sand }}
    >
      <div
        ref={stage}
        data-offscreen={inView ? undefined : ""}
        className="relative h-svh min-h-[38rem] select-none [--ground:80%] [--horizon:47%] [--size:min(43svh,100vw)] data-offscreen:**:[animation-play-state:paused] dk:[--horizon:54%] dk:[--size:52svh] short:min-h-0 short:[--horizon:54%] short:[--size:56svh]"
      >
        <div style={EDGE}>
          <WaveEdge />
        </div>
        <div className="absolute inset-0 overflow-clip">
          <Seafront colors={NIGHT_COLORS} />
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-(--horizon) overflow-hidden"
            style={{ background: NIGHT_SKY }}
          >
            {STARS.map(({ left, top, size }) => (
              <span
                key={left}
                className="absolute rounded-full bg-foam/70"
                style={{ left, top, width: size, height: size }}
              />
            ))}
          </div>
          <div data-fire="sea" className="absolute inset-x-0 top-(--horizon) h-[14%]" />
          <canvas
            data-fire="sky"
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
          <div data-fire="ground" aria-hidden className="absolute top-(--ground) left-1/2 size-0">
            <div
              data-fire="slipper"
              className="absolute bottom-0 h-[calc(var(--size)*0.88)] w-[calc(var(--size)*0.3757)] -translate-x-1/2 [clip-path:inset(-10%_-20%_0_-20%)]"
            >
              {EDGES.map(({ color, shift }) => (
                <div
                  key={color}
                  className="absolute inset-x-0 top-0 h-(--size) rotate-180"
                  style={{ clipPath: SOLE_SHAPES[0], background: color, translate: shift }}
                />
              ))}
              <picture>
                <source media={LIGHT_SCREEN} srcSet={lightTexture(SLIPPER_SCAN.textures.footbed)} />
                <Image
                  src={SLIPPER_SCAN.textures.footbed}
                  alt=""
                  width={1024}
                  height={2048}
                  crossOrigin="anonymous"
                  unoptimized
                  draggable={false}
                  className="absolute top-0 h-(--size) w-full max-w-none rotate-180 brightness-[1.2]"
                  style={{ clipPath: SOLE_SHAPES[0] }}
                />
              </picture>
            </div>
            <div className="absolute" style={seafrontColors(NIGHT_COLORS)}>
              <Mound className="left-[calc(var(--size)*-0.33)] w-[calc(var(--size)*0.66)] max-w-none -translate-y-[45%]" />
            </div>
          </div>
          <canvas
            data-fire="strap"
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
          {WISH_SHOTS.map(({ id, ink, wide, tall }) => (
            <div
              key={id}
              aria-hidden
              className="pointer-events-none absolute top-(--tall-y) left-(--tall-x) -translate-1/2 spread:top-(--wide-y) spread:left-(--wide-x)"
              style={
                {
                  "--wide-x": `${wide.x}%`,
                  "--wide-y": `${wide.y}%`,
                  "--tall-x": `${tall.x}%`,
                  "--tall-y": `${tall.y}%`,
                  color: ink,
                } as CSSProperties
              }
            >
              <p
                data-fire="word"
                className="invisible font-display text-[min(14vw,9svh)] leading-none whitespace-nowrap uppercase [text-shadow:0_0.06em_0_#07162B] dk:text-[min(7.4vw,15svh)] short:text-[min(7.4vw,13svh)]"
              >
                {LABELS[id]}
              </p>
            </div>
          ))}
          <div
            className={`pointer-events-none absolute inset-x-(--gutter) top-[7%] text-center text-foam transition-[transform,opacity] duration-500 ease-out-expo short:top-[5%] ${shots > 0 ? "-translate-y-6 opacity-0" : ""}`}
          >
            <h2
              id="fogos-titulo"
              className="font-display text-[clamp(2.4rem,6.4vw,6.5rem)] leading-display"
            >
              {FIREWORKS.title}
            </h2>
            <p className="mt-3 font-semibold dk:text-lead">{FIREWORKS.lead}</p>
          </div>
          <button
            type="button"
            data-fire="handle"
            aria-label={FIREWORKS.handle}
            aria-disabled={phase !== "night"}
            className={`absolute top-[calc(var(--ground)-var(--size)*0.15)] left-1/2 h-[calc(var(--size)*0.62)] w-[calc(var(--size)*0.8)] -translate-1/2 touch-none rounded-3xl outline-night ${phase === "night" ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"}`}
          />
          <div className="pointer-events-none absolute inset-x-(--gutter) bottom-4 flex flex-col items-center gap-2 dk:grid dk:grid-cols-[1fr_auto_1fr] dk:items-center short:bottom-2 short:grid short:grid-cols-[1fr_auto_1fr] short:items-center">
            <p
              aria-hidden={!done}
              className={`font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-none text-night transition-[transform,opacity] duration-500 ease-out-expo dk:col-start-2 dk:row-start-1 short:col-start-2 short:row-start-1 ${done ? "" : "translate-y-6 scale-75 opacity-0"}`}
            >
              {FIREWORKS.closing}
            </p>
            <div className="flex items-center gap-2 dk:contents short:contents">
              <button
                ref={againButton}
                type="button"
                inert={!done}
                onClick={() => {
                  director.current?.again();
                  stage.current
                    ?.querySelector<HTMLElement>("[data-fire=handle]")
                    ?.focus({ preventScroll: true });
                }}
                className={`pointer-events-auto min-h-11 rounded-pill bg-night px-4 text-sm font-extrabold whitespace-nowrap text-foam outline-night transition-opacity duration-500 dk:col-start-3 dk:justify-self-end dk:px-6 short:col-start-3 short:justify-self-end ${done ? "" : "opacity-0"}`}
              >
                {FIREWORKS.again}
              </button>
            </div>
          </div>
          <p aria-live="polite" className="sr-only">
            {done ? FIREWORKS.closing : shots > 0 ? LABELS[WISH_SHOTS[shots - 1].id] : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
