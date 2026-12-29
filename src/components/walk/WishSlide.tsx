import Image from "next/image";
import type { CSSProperties } from "react";
import { PAIR_IMAGES } from "@/data/images";
import type { Wish } from "@/data/types";
import { WALK, WALK_COLORS } from "@/data/walk";

const FEET = ["inset(0 50% 0 0)", "inset(0 0 0 50%)"] as const;

type WishSlideProps = { wish: Wish; first: boolean; onFocus: () => void };

export function WishSlide({ wish, first, onFocus }: WishSlideProps) {
  const { bg, fg } = WALK_COLORS[wish.id];
  const image = PAIR_IMAGES[wish.image].pair;

  return (
    <article
      data-walk="slide"
      aria-label={wish.label}
      className={`relative h-lvh min-h-[30rem] overflow-clip bg-(--slide) text-(--ink) motion-safe:absolute motion-safe:inset-0 short:min-h-0 ${
        first ? "" : "motion-safe:invisible motion-safe:[clip-path:inset(100%)]"
      }`}
      style={{ "--slide": bg, "--ink": fg } as CSSProperties}
    >
      <div className="absolute inset-x-0 top-0 h-svh">
        <p
          aria-hidden
          data-walk="text"
          className="absolute inset-x-(--gutter) top-[6%] text-center text-lead font-bold"
        >
          {WALK.title}
        </p>
        <h3
          data-walk="text"
          className="absolute inset-x-0 top-[13%] text-center font-display text-[min(15vw,20svh)] leading-[0.9] uppercase short:text-[min(12vw,17svh)]"
        >
          {wish.label}
        </h3>
        <div
          aria-hidden
          className="absolute inset-x-0 top-[56%] flex -translate-y-1/2 justify-center"
        >
          <div
            data-walk="pair"
            className="relative h-[min(42svh,66vw)] -rotate-7 will-change-transform dk:h-[42svh] short:h-[34svh]"
            style={{ aspectRatio: `${image.width} / ${image.height}` }}
          >
            {FEET.map((clipPath) => (
              <div
                key={clipPath}
                data-walk="foot"
                className="absolute inset-0 drop-shadow-[0_16px_14px_rgb(7_22_43/0.32)] will-change-transform"
              >
                <Image
                  {...image}
                  alt=""
                  draggable={false}
                  loading="eager"
                  sizes="(min-width: 900px) 34vw, 72vw"
                  className="h-full w-full"
                  style={{ clipPath }}
                />
              </div>
            ))}
          </div>
        </div>
        <div
          data-walk="text"
          className="absolute inset-x-(--gutter) bottom-[4%] flex flex-col items-center gap-3 text-center"
        >
          <p className="text-sm font-bold dk:text-base">
            {wish.product} · {wish.colorName}
          </p>
          <a
            href={wish.href}
            target="_blank"
            rel="noopener noreferrer"
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) onFocus();
            }}
            aria-label={`${wish.label}. ${WALK.buy}: ${wish.product} ${wish.colorName}, ${WALK.buyNote}`}
            className="visible flex min-h-12 items-center gap-2 rounded-pill bg-(--ink) px-7 py-3 font-extrabold text-(--slide) outline-(--ink) transition-transform duration-300 ease-out-expo active:scale-95 hover-mouse:hover:scale-105"
          >
            {WALK.buy}
            <span aria-hidden>↗</span>
          </a>
        </div>
      </div>
    </article>
  );
}
