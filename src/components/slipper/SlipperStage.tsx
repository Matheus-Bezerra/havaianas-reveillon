"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { HERO_IMAGES } from "@/data/images";
import { SLIPPER_STAGE } from "@/data/slipper-stage";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useWebGL } from "@/hooks/useWebGL";

const SlipperScene = dynamic(() => import("./SlipperScene").then((module) => module.SlipperScene), {
  ssr: false,
});

export function SlipperStage() {
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const inView = useInView(stage);
  const reduced = usePrefersReducedMotion();
  const webgl = useWebGL();
  const handleReady = useCallback(() => setReady(true), []);

  if (webgl === false) {
    return (
      <div className="flex h-svh items-center justify-center p-10">
        <Image
          {...HERO_IMAGES.top}
          alt={SLIPPER_STAGE.still}
          className="h-full w-auto object-contain"
          priority
        />
      </div>
    );
  }

  return (
    <div
      ref={stage}
      role="img"
      aria-label={reduced ? SLIPPER_STAGE.still : SLIPPER_STAGE.alt}
      className={`h-svh transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
    >
      {webgl && <SlipperScene active={inView} still={reduced} onReady={handleReady} />}
    </div>
  );
}
