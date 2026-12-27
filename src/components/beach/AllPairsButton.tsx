"use client";

import Image from "next/image";
import { useState } from "react";
import { BEACH } from "@/data/beach";
import { PAIR_IMAGES } from "@/data/images";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";

export function AllPairsButton() {
  const [shown, setShown] = useState(false);

  useGSAP(() => {
    ScrollTrigger.create({
      start: () => window.innerHeight * 0.9,
      endTrigger: `#${BEACH.id}`,
      end: "top 70%",
      onToggle: (self) => setShown(self.isActive),
    });
  });

  return (
    <a
      href={`#${BEACH.id}`}
      aria-label={BEACH.shortcut}
      className={`fixed right-(--gutter) bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-pill bg-foam text-sm font-extrabold text-night outline-night transition-[transform,opacity,visibility] duration-500 ease-out-expo dk:pr-5 dk:pl-4 ${
        shown ? "" : "invisible translate-y-[200%] opacity-0"
      }`}
    >
      <Image
        {...PAIR_IMAGES["brasil-logo-azul"].single}
        alt=""
        sizes="32px"
        className="h-8 w-auto rotate-20"
      />
      <span className="hidden dk:inline">{BEACH.shortcut}</span>
    </a>
  );
}
