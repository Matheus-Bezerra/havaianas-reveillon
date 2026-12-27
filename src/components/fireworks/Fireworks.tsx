"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Mound } from "@/components/beach/Mound";
import { WaveEdge } from "@/components/sea/WaveEdge";
import { BEACH_COLORS } from "@/data/beach";
import { DAWN_RINGS, FIREWORKS, NIGHT_COLORS, NIGHT_SKY, WISH_SHOTS } from "@/data/fireworks";
import { PAIR_IMAGES } from "@/data/images";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import { WISHES } from "@/data/wishes";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { SOLE_SHAPES } from "@/lib/beach/goal";
import { FireworksDirector, type FireworkPhase } from "@/lib/fireworks/director";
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
const DAY_EDGE = { "--water": DAWN_RINGS[0].color } as CSSProperties;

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
  const day = phase === "day";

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
    if (day && document.activeElement?.matches("[data-fire=handle]")) {
      againButton.current?.focus({ preventScroll: true });
    }
  }, [day]);

  return (
    <section
      id={FIREWORKS.id}
      aria-labelledby="fogos-titulo"
      className="relative z-10 pt-14"
      style={{ background: BEACH_COLORS.sand }}
    >
      <div
        ref={stage}
        data-offscreen={inView ? undefined : ""}
        className="relative h-svh min-h-[38rem] select-none [--ground:80%] [--horizon:47%] [--size:min(43svh,100vw)] data-offscreen:**:[animation-play-state:paused] dk:[--horizon:54%] dk:[--size:52svh]"
      >
        <div style={EDGE}>
          <WaveEdge />
        </div>
        <div data-fire="day" className="opacity-0" style={DAY_EDGE}>
          <WaveEdge />
        </div>
        <div className="absolute inset-0 overflow-clip">
          <Seafront colors={BEACH_COLORS} sunlit />
          <div data-fire="night" className="absolute inset-0">
            <Seafront colors={NIGHT_COLORS} />
          </div>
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
            {DAWN_RINGS.map(({ color }) => (
              <div
                key={color}
                data-fire="ring"
                className="absolute inset-0 [clip-path:circle(0px_at_50%_100%)]"
                style={{ background: color }}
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
              data-fire="day"
              className="absolute top-0 h-[calc(var(--size)*0.88)] w-[calc(var(--size)*0.3757)] origin-top -translate-x-1/2 -scale-y-20 -skew-x-24 opacity-0"
              style={{ background: BEACH_COLORS.shade, clipPath: SOLE_SHAPES[0] }}
            />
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
            </div>
            {[BEACH_COLORS, NIGHT_COLORS].map((colors) => (
              <div
                key={colors.sand}
                data-fire={colors === NIGHT_COLORS ? "night" : undefined}
                className="absolute"
                style={seafrontColors(colors)}
              >
                <Mound className="left-[calc(var(--size)*-0.33)] w-[calc(var(--size)*0.66)] max-w-none -translate-y-[45%]" />
              </div>
            ))}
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
              className="pointer-events-none absolute top-(--tall-y) left-(--tall-x) -translate-1/2 dk:top-(--wide-y) dk:left-(--wide-x)"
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
                className="invisible font-display text-[min(14vw,9svh)] leading-none whitespace-nowrap uppercase [text-shadow:0_0.06em_0_#07162B] dk:text-[min(7.4vw,15svh)]"
              >
                {LABELS[id]}
              </p>
            </div>
          ))}
          <div
            className={`pointer-events-none absolute inset-x-(--gutter) top-[7%] text-center text-foam transition-[transform,opacity] duration-500 ease-out-expo ${shots > 0 ? "-translate-y-6 opacity-0" : ""}`}
          >
            <h2
              id="fogos-titulo"
              className="font-display text-[clamp(2.4rem,6.4vw,6.5rem)] leading-display"
            >
              {FIREWORKS.title}
            </h2>
            <p className="mt-3 font-semibold dk:text-lead">{FIREWORKS.lead}</p>
          </div>
          <div
            inert={!day}
            className={`absolute inset-x-(--gutter) top-[7%] flex flex-col items-center gap-4 text-center text-night transition-[transform,opacity] duration-700 ease-out-expo ${day ? "delay-700" : "pointer-events-none translate-y-8 opacity-0"}`}
          >
            <p className="font-display text-[clamp(2.4rem,6.4vw,6.5rem)] leading-display">
              {FIREWORKS.closing}
            </p>
            <button
              ref={againButton}
              type="button"
              onClick={() => {
                director.current?.again();
                stage.current
                  ?.querySelector<HTMLElement>("[data-fire=handle]")
                  ?.focus({ preventScroll: true });
              }}
              className="min-h-11 rounded-pill bg-night px-6 text-sm font-extrabold text-foam outline-night"
            >
              {FIREWORKS.again}
            </button>
          </div>
          <button
            type="button"
            data-fire="handle"
            aria-label={FIREWORKS.handle}
            aria-disabled={phase !== "night"}
            className={`absolute top-[calc(var(--ground)-var(--size)*0.2)] left-1/2 h-[calc(var(--size)*0.52)] w-[calc(var(--size)*0.62)] -translate-1/2 touch-none rounded-3xl outline-foam ${phase === "night" ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"}`}
          />
          <p aria-live="polite" className="sr-only">
            {day ? FIREWORKS.closing : shots > 0 ? LABELS[WISH_SHOTS[shots - 1].id] : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
