"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { preload } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { HERO, HERO_STRIKER, type HeroSide } from "@/data/hero";
import { HERO_IMAGES, PAIR_IMAGES } from "@/data/images";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useWebGL } from "@/hooks/useWebGL";
import { createActor } from "@/lib/hero/actor";
import { HeroDirector } from "@/lib/hero/director";
import { FULL_SCREEN, LIGHT_SCREEN, lightTexture } from "@/lib/slipper/textures";
import { themeStyle } from "@/lib/theme";
import { Backdrop, SIDE_THEMES } from "./Backdrop";
import { FlyingSlippers } from "./FlyingSlippers";
import { StandIn } from "./StandIn";

const loadScene = () => import("./HeroScene").then((module) => module.HeroScene);
const HeroScene = dynamic(loadScene, { ssr: false });

if (typeof window !== "undefined") void loadScene();

export function Hero() {
  const stage = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const director = useRef<HeroDirector | null>(null);
  const [actor] = useState(() => createActor());
  const [side, setSide] = useState<HeroSide>("before");
  const [ready, setReady] = useState(false);
  const [resting, setResting] = useState(false);
  const inView = useInView(view, "-1px");
  const reduced = usePrefersReducedMotion();
  const webgl = useWebGL();
  const still = reduced || webgl === false;
  const after = side === "after";
  const { title, scene } = HERO[side];

  for (const texture of Object.values(SLIPPER_SCAN.textures)) {
    const shared = { as: "image", crossOrigin: "anonymous" } as const;
    preload(texture, { ...shared, media: FULL_SCREEN });
    preload(lightTexture(texture), { ...shared, media: LIGHT_SCREEN });
  }

  useEffect(() => {
    if (still || !webgl || !stage.current) return;
    const current = new HeroDirector(stage.current, actor, setSide, () => setResting(true));
    director.current = current;
    return () => {
      current.destroy();
      director.current = null;
      setResting(false);
    };
  }, [still, webgl, actor]);

  useEffect(() => {
    if (ready && inView) director.current?.start();
  }, [ready, inView]);

  const handleReady = useCallback(() => setReady(true), []);

  return (
    <>
      <div ref={view} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-svh" />
      <section
        ref={stage}
        data-offscreen={inView ? undefined : ""}
        className="sticky top-0 h-svh overflow-clip bg-bg text-fg data-offscreen:**:[animation-play-state:paused]"
        style={themeStyle(SIDE_THEMES[side])}
      >
        <div data-hero="shaker" className="absolute inset-0">
          <Backdrop side="before" current={!after} shown={!still || !after} />
          <div data-hero="flash" className="invisible absolute -inset-8 bg-foam" />
          <Backdrop side="after" current={after} shown={after} />
          {webgl === false ? (
            <Image
              {...(after ? HERO_IMAGES.top : HERO_IMAGES.sole)}
              alt={scene}
              className="absolute inset-x-0 top-[18%] mx-auto h-[52%] w-auto"
              priority
            />
          ) : (
            <div
              data-hero="slipper"
              role="img"
              aria-label={scene}
              className={`pointer-events-none absolute inset-0 ${still ? "" : "opacity-0"}`}
            >
              {webgl && (
                <HeroScene
                  side={side}
                  actor={actor}
                  still={still}
                  resting={resting}
                  active={inView}
                  onReady={handleReady}
                />
              )}
            </div>
          )}
          {!still && <StandIn />}
          <FlyingSlippers side="before" front shown={!still || !after} />
          <FlyingSlippers side="after" front shown={after} />
          {!still && (
            <div
              data-hero="striker"
              aria-hidden
              className="pointer-events-none invisible absolute top-0 left-0 will-change-transform"
            >
              <Image
                {...PAIR_IMAGES[HERO_STRIKER].single}
                alt=""
                loading="eager"
                sizes="25vw"
                className="h-full w-auto max-w-none drop-shadow-[0_18px_14px_rgb(7_22_43/0.28)]"
              />
            </div>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-(--gutter) bottom-7 flex flex-col items-start gap-4 dk:flex-row dk:items-end dk:justify-between short:bottom-3">
          <div aria-live="polite">
            <h1
              data-hero="caption"
              className="font-display text-[clamp(2.25rem,4.2vw,5rem)] leading-display [--i:2] motion-safe:animate-rise-in short:text-2xl"
            >
              {title}
            </h1>
          </div>
          {still && !after && (
            <button
              type="button"
              onClick={() => setSide("after")}
              className="pointer-events-auto shrink-0 rounded-pill bg-accent px-7 py-4 font-bold text-on"
            >
              {HERO.before.action}
            </button>
          )}
        </div>
      </section>
    </>
  );
}
