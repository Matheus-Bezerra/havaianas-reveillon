import { getImageProps } from "next/image";
import { HERO_STAND_IN } from "@/data/hero";

const { media, wide, tall } = HERO_STAND_IN;

export function StandIn() {
  const shared = { alt: "", sizes: "150vh", loading: "eager" } as const;
  const { props: large } = getImageProps({ ...shared, ...wide });
  const { props: narrow } = getImageProps({ ...shared, ...tall });

  return (
    <div
      data-hero="stand-in"
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-clip motion-reduce:hidden"
    >
      <div className="size-full origin-[50%_45%] motion-safe:animate-drop-in">
        <picture
          data-hero="wobble"
          className="block size-full origin-[50%_45%] motion-safe:animate-beg"
        >
          <source media={media} srcSet={large.srcSet} sizes={large.sizes} />
          <img
            {...narrow}
            alt=""
            fetchPriority="high"
            className="absolute top-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
          />
        </picture>
      </div>
    </div>
  );
}
