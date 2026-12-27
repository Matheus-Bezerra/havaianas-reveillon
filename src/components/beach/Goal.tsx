import Image from "next/image";
import type { CSSProperties } from "react";
import type { BeachPair } from "@/data/beach";
import { HERO_IMAGES, PAIR_IMAGES } from "@/data/images";
import { BURIED, FOOT_RATIO, planted, SHADOW_SHAPES, SIDES, SOLE_SHAPES } from "@/lib/beach/goal";

const GROUND = `${(1 - BURIED) * 100}%`;

export function goalPlace({ wide, tall }: BeachPair): CSSProperties {
  return {
    "--wide-x": `${wide.x}%`,
    "--wide-y": `${wide.y}%`,
    "--wide-depth": wide.depth,
    "--tall-x": `${tall.x}%`,
    "--tall-y": `${tall.y}%`,
    "--tall-depth": tall.depth,
  } as CSSProperties;
}

export const GOAL_PLACE =
  "absolute top-(--tall-y) left-(--tall-x) [--depth:var(--tall-depth)] [--size:calc(var(--show)*var(--depth))] dk:top-(--wide-y) dk:left-(--wide-x) dk:[--depth:var(--wide-depth)]";

export function Goal({ pair, hot }: { pair: BeachPair; hot: boolean }) {
  const image = PAIR_IMAGES[pair.image].pair;

  return (
    <div
      data-beach="goal"
      aria-hidden
      className={`pointer-events-none size-0 ${GOAL_PLACE}`}
      style={goalPlace(pair)}
    >
      {SIDES.map((side, i) => {
        const { x } = planted(side, 100);
        const left = `calc(var(--size) * ${x / 100})`;
        return (
          <div key={side} className="absolute top-0" style={{ left }}>
            <div
              data-beach="shadow"
              className="absolute"
              style={{
                width: `calc(var(--size) * ${FOOT_RATIO})`,
                height: "var(--size)",
                left: `calc(var(--size) * ${-FOOT_RATIO / 2})`,
                top: `calc(var(--size) * ${BURIED - 1})`,
              }}
            >
              <div
                className="h-full w-full bg-(--shade)"
                style={{
                  clipPath: SHADOW_SHAPES[i],
                  transform: "skewX(-62deg) scaleY(0.62)",
                  transformOrigin: `50% ${GROUND}`,
                }}
              />
            </div>
            <span
              className="absolute -translate-1/2 rounded-[50%] bg-(--hole)"
              style={{ width: "calc(var(--size) * 0.36)", height: "calc(var(--size) * 0.09)" }}
            />
          </div>
        );
      })}
      <div data-beach="clip" className="absolute size-0">
        <div
          className={`transition-transform duration-300 ease-out-expo ${hot ? "-translate-y-2" : ""}`}
        >
          {SIDES.map((side, i) => (
            <div
              key={side}
              data-beach="foot"
              className="absolute will-change-transform transform-3d"
              style={{
                width: `calc(var(--show) * ${FOOT_RATIO})`,
                height: "var(--show)",
                left: `calc(var(--show) * ${-FOOT_RATIO / 2})`,
                top: "calc(var(--show) * -0.5)",
              }}
            >
              <div className="absolute inset-0 overflow-hidden backface-hidden">
                <Image
                  {...image}
                  alt=""
                  draggable={false}
                  sizes="(min-width: 900px) 40vh, 62vw"
                  className="h-full w-[200%] max-w-none"
                  style={{ marginLeft: i === 0 ? 0 : "-100%" }}
                />
              </div>
              <div
                className="absolute inset-0 backface-hidden"
                style={{
                  transform: "rotateY(180deg)",
                  clipPath: SOLE_SHAPES[1 - i],
                  backgroundColor: pair.sole,
                  backgroundImage: `url(${HERO_IMAGES.sole.src})`,
                  backgroundSize: "100% 100%",
                  backgroundBlendMode: "multiply",
                }}
              />
            </div>
          ))}
        </div>
      </div>
      {SIDES.map((side) => (
        <svg
          key={side}
          data-beach="mound"
          viewBox="0 0 100 30"
          className="absolute overflow-visible"
          style={{
            width: "calc(var(--size) * 0.56)",
            left: `calc(var(--size) * ${planted(side, 100).x / 100 - 0.28})`,
            top: "calc(var(--size) * -0.045)",
          }}
        >
          <path
            d="M0 22 C10 6 24 12 34 7 S58 9 68 5 S92 8 100 22 C84 32 16 32 0 22Z"
            fill="var(--shade)"
          />
          <path
            d="M3 20 C12 7 25 13 35 9 S57 11 67 7 S88 9 94 19 C78 27 18 27 3 20Z"
            fill="var(--mound)"
          />
        </svg>
      ))}
    </div>
  );
}
