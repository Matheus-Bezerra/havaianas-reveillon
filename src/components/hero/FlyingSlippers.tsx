import type { CSSProperties } from "react";
import Image from "next/image";
import { FLYING_SLIPPERS, type HeroSide } from "@/data/hero";
import { PAIR_IMAGES } from "@/data/images";

type FlyingSlippersProps = { side: HeroSide; front: boolean; shown: boolean };

export function FlyingSlippers({ side, front, shown }: FlyingSlippersProps) {
  return (
    <div
      aria-hidden
      data-hero={front ? "flyers-front" : "flyers-back"}
      className={`pointer-events-none absolute inset-0 ${shown ? "" : "invisible"}`}
    >
      {FLYING_SLIPPERS[side]
        .filter((slipper) => slipper.front === front)
        .map((slipper, i) => (
          <div
            key={`${slipper.image}-${slipper.left}`}
            data-hero={`flyer-${side}`}
            className={`absolute will-change-transform ${side === "before" ? "motion-safe:animate-rain-in" : ""}`}
            style={
              {
                "--i": i,
                left: slipper.left,
                top: slipper.top,
                height: `min(${slipper.height}svh, ${slipper.height * 1.1}vw)`,
              } as CSSProperties
            }
          >
            <Image
              {...PAIR_IMAGES[slipper.image].single}
              alt=""
              loading="eager"
              sizes="25vw"
              className="h-full w-auto max-w-none animate-float drop-shadow-[0_18px_14px_rgb(7_22_43/0.28)]"
              style={{
                rotate: `${slipper.turn}deg`,
                animationDelay: `${i * -1.3}s`,
                filter: slipper.blur ? `blur(${slipper.blur}px)` : undefined,
              }}
            />
          </div>
        ))}
    </div>
  );
}
