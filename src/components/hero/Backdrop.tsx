import type { HeroSide } from "@/data/hero";
import { THEMES } from "@/data/themes";
import { themeStyle } from "@/lib/theme";
import { Board } from "./Board";
import { FlyingSlippers } from "./FlyingSlippers";

export const SIDE_THEMES = { before: THEMES.brand, after: THEMES.turned } as const;

type BackdropProps = { side: HeroSide; current: boolean; shown: boolean };

export function Backdrop({ side, current, shown }: BackdropProps) {
  return (
    <div
      data-hero={`layer-${side}`}
      aria-hidden={!current}
      style={themeStyle(SIDE_THEMES[side])}
      className={`absolute inset-0 ${shown ? "" : "invisible"}`}
    >
      <div className="absolute -inset-8 bg-bg bg-[radial-gradient(circle_at_50%_42%,var(--bg2),var(--bg)_68%)]" />
      <div className="absolute inset-0 text-fg">
        <Board side={side} />
        <FlyingSlippers side={side} front={false} shown={shown} />
      </div>
    </div>
  );
}
