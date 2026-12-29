import type { CSSProperties } from "react";
import { Logo } from "@/components/Logo";
import { HERO, type HeroSide } from "@/data/hero";

const COLORS = {
  before: { logo: "text-foam", words: "text-[#7E0013]" },
  after: { logo: "text-brand", words: "text-fg" },
} as const satisfies Record<HeroSide, { logo: string; words: string }>;

const ENTRANCE = {
  before: {
    logo: "motion-safe:animate-logo-in",
    word: "motion-safe:animate-rise-in",
  },
  after: { logo: "", word: "" },
} as const;

export function Board({ side }: { side: HeroSide }) {
  const entrance = ENTRANCE[side];

  return (
    <div data-hero={`board-${side}`} className="absolute inset-0">
      <div className="absolute inset-x-0 top-[4svh] flex justify-center dk:top-[3svh]">
        <div className={entrance.logo}>
          <Logo
            className={`w-[min(80vw,54svh)] overflow-visible dk:w-[min(34vw,68svh)] short:w-[min(34vw,52svh)] ${COLORS[side].logo}`}
          />
        </div>
      </div>
      <p
        className={`absolute inset-x-0 top-[75svh] flex -translate-y-1/2 flex-col items-center gap-[0.12em] text-center font-display leading-[0.76] dk:top-[79svh] dk:flex-row dk:justify-center dk:gap-[0.3em] dk:text-[min(15svh,9vw)] short:top-[79svh] short:flex-row short:justify-center short:gap-[0.3em] ${COLORS[side].words}`}
      >
        {HERO[side].words.map((word, i) => (
          <span
            key={word}
            data-hero={`words-${side}`}
            className={`${word.length > 3 ? "max-dk:text-[min(25vw,10.5svh)]" : "max-dk:text-[min(36vw,15svh)]"} short:text-[min(15svh,9vw)]! ${entrance.word}`}
            style={{ "--i": i } as CSSProperties}
          >
            {word}
          </span>
        ))}
      </p>
    </div>
  );
}
