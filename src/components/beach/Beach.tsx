"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { WaveEdge } from "@/components/sea/WaveEdge";
import { BEACH, BEACH_COLORS, BEACH_PAIRS } from "@/data/beach";
import { EXTERNAL } from "@/data/links";
import { WALK_COLORS } from "@/data/walk";
import { WISHES } from "@/data/wishes";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { BeachDirector } from "@/lib/beach/director";
import { Goal, GOAL_PLACE, goalPlace } from "./Goal";
import { Shore } from "./Shore";
import { Towel } from "./Towel";

const GRAINS = Array.from({ length: 98 }, (_, i) => i);
const LAST_WISH = WISHES[WISHES.length - 1];

const palette = Object.fromEntries(
  Object.entries(BEACH_COLORS).map(([name, color]) => [`--${name}`, color]),
) as CSSProperties;

export function Beach() {
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const director = useRef<BeachDirector | null>(null);
  const last = useRef<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const [hot, setHot] = useState<number | null>(null);
  const inView = useInView(stage, "-1px");
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const current = new BeachDirector(element, reduced, {
      onTowel: setShown,
      onOpen: setOpen,
      onSettle: (index) => {
        if (index !== null) title.current?.focus({ preventScroll: true });
        else if (last.current !== null) {
          buttons.current[last.current]?.focus({ preventScroll: true });
        }
        last.current = index;
      },
    });
    director.current = current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        current.enter();
        observer.disconnect();
      },
      { threshold: 0.55 },
    );
    observer.observe(element);
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") current.close();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      observer.disconnect();
      current.destroy();
      director.current = null;
      setOpen(null);
    };
  }, [reduced]);

  const handleSand = (event: MouseEvent) => {
    if ((event.target as Element).closest("a, button, #canga, [data-beach=ball]")) return;
    director.current?.close();
  };

  return (
    <section
      aria-labelledby="pares-titulo"
      className="relative z-10 pt-14"
      style={{ ...palette, background: WALK_COLORS[LAST_WISH.id].bg }}
    >
      <div
        ref={stage}
        id={BEACH.id}
        data-offscreen={inView ? undefined : ""}
        onClick={handleSand}
        className="relative h-svh min-h-[38rem] bg-(--sand) text-(--ink) select-none [--show:min(38svh,72vw)] data-offscreen:**:[animation-play-state:paused] dk:[--show:min(46svh,34vw)] short:min-h-0 short:[--show:min(52svh,30vw)]"
      >
        <WaveEdge />
        <div className="absolute inset-0 overflow-clip">
          <Shore />
          <div
            aria-hidden
            className="absolute top-[93%] left-1/2 h-[26%] w-[min(70vw,34rem)] -translate-1/2 rounded-[50%] border-[6px] border-(--wet)"
          />
          <div
            data-beach="trail"
            aria-hidden
            className="absolute bottom-[7%] left-1/2 -ml-4 h-0 w-8 origin-bottom bg-(--wet) [clip-path:polygon(20%_100%,80%_100%,64%_0,36%_0)]"
          />
          {BEACH_PAIRS.map((pair, i) => (
            <Goal key={pair.image} pair={pair} hot={hot === i && open !== i} />
          ))}
          <div
            data-beach="ball"
            aria-hidden
            onClick={() => director.current?.random()}
            className="absolute top-[93%] left-1/2 size-0 cursor-pointer"
          >
            <div
              data-beach="ball-shadow"
              className="absolute top-0 -left-[calc(var(--show)*0.08)] h-[calc(var(--show)*0.07)] w-[calc(var(--show)*0.28)] -translate-y-1/2 rounded-[50%] bg-(--shade)"
            />
            <div data-beach="ball-body" className="absolute">
              <canvas
                data-beach="ball-skin"
                className="absolute bottom-0 -left-[calc(var(--show)*0.11)] size-[calc(var(--show)*0.22)] max-w-none"
              />
            </div>
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-0 z-9">
            {GRAINS.map((grain) => (
              <span
                key={grain}
                data-beach="grain"
                className="absolute top-0 left-0 size-3.5 rounded-full opacity-0"
              />
            ))}
          </div>
          <ul className="[pointer-events:none] absolute inset-0 z-10">
            {BEACH_PAIRS.map((pair, i) => (
              <li key={pair.image} className={GOAL_PLACE} style={goalPlace(pair)}>
                <button
                  ref={(element) => {
                    buttons.current[i] = element;
                  }}
                  type="button"
                  aria-expanded={open === i}
                  aria-controls="canga"
                  aria-label={`${BEACH.kick} ${pair.product} ${pair.colorName}`}
                  onClick={() => director.current?.select(i)}
                  onPointerEnter={() => setHot(i)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(i)}
                  onBlur={() => setHot(null)}
                  className="pointer-events-auto absolute bottom-[calc(var(--size)*-0.14)] left-[calc(var(--size)*-0.72)] h-[calc(var(--size)*1.02)] w-[calc(var(--size)*1.44)] rounded-3xl outline-(--ink)"
                />
              </li>
            ))}
          </ul>
          <div className="pointer-events-none absolute inset-x-(--gutter) top-[4%] z-10 flex flex-col items-center gap-4 text-center text-(--foam) dk:top-[5%] dk:flex-row dk:justify-between dk:text-left short:flex-row short:justify-between short:text-left">
            <div>
              <h2
                id="pares-titulo"
                className="font-display text-[clamp(2.1rem,4.6vw,4.5rem)] leading-display"
              >
                {BEACH.title}
              </h2>
              <p className="mt-2 font-semibold dk:text-lead">{BEACH.lead}</p>
            </div>
            <a
              href={BEACH.more.href}
              {...EXTERNAL}
              className={`pointer-events-auto flex min-h-12 shrink-0 items-center gap-2 rounded-pill bg-(--foam) px-6 py-3 font-extrabold text-(--ink) outline-(--foam) transition-[transform,opacity,visibility] duration-300 ease-out-expo active:scale-95 hover-mouse:hover:scale-105 ${open === null ? "" : "max-dk:invisible max-dk:opacity-0"}`}
            >
              {BEACH.more.label}
              <span aria-hidden>↗</span>
              <span className="sr-only">, {BEACH.buyNote}</span>
            </a>
          </div>
          <Towel
            pair={BEACH_PAIRS[shown]}
            title={title}
            onClose={() => director.current?.close()}
          />
          <p
            data-beach="cheer"
            aria-hidden
            className="pointer-events-none invisible absolute inset-0 z-19 flex items-center justify-center font-display text-[min(34vw,52svh)] leading-none text-(--foam) [text-shadow:0_0.035em_0_var(--ink)]"
          >
            {[...BEACH.goal].map((letter) => (
              <span key={letter} className="inline-block">
                {letter}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
