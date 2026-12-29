import type { CSSProperties } from "react";
import { Shore } from "@/components/beach/Shore";

type SeafrontProps = { colors: Record<string, string> };

export function seafrontColors(colors: Record<string, string>): CSSProperties {
  return Object.fromEntries(
    Object.entries(colors).map(([name, color]) => [`--${name}`, color]),
  ) as CSSProperties;
}

export function Seafront({ colors }: SeafrontProps) {
  return (
    <div aria-hidden className="absolute inset-0" style={seafrontColors(colors)}>
      <div className="absolute inset-x-0 top-(--horizon) bottom-0 bg-(--sand)" />
      <Shore className="top-(--horizon) h-[14%]" />
    </div>
  );
}
