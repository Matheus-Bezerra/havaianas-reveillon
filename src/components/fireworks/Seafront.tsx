import type { CSSProperties } from "react";
import { Shore } from "@/components/beach/Shore";

type SeafrontProps = { colors: Record<string, string>; sunlit?: boolean };

const GLINTS = [
  "top-[8%] w-[17vmin]",
  "top-[24%] w-[24vmin]",
  "top-[41%] w-[13vmin]",
  "top-[58%] w-[19vmin]",
  "top-[74%] w-[9vmin]",
] as const;

export function seafrontColors(colors: Record<string, string>): CSSProperties {
  return Object.fromEntries(
    Object.entries(colors).map(([name, color]) => [`--${name}`, color]),
  ) as CSSProperties;
}

export function Seafront({ colors, sunlit = false }: SeafrontProps) {
  return (
    <div aria-hidden className="absolute inset-0" style={seafrontColors(colors)}>
      <div className="absolute inset-x-0 top-(--horizon) bottom-0 bg-(--sand)" />
      <Shore className="top-(--horizon) h-[14%]" />
      {sunlit && (
        <div className="absolute inset-x-0 top-(--horizon) h-[14%]">
          {GLINTS.map((glint) => (
            <span
              key={glint}
              className={`absolute left-1/2 h-[6%] -translate-x-1/2 rounded-pill bg-[#FFC629] ${glint}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
