import { CREST, CREST_WIDTH } from "@/lib/sea/crest";

const shape = `${CREST} V-60 H0 Z`;
const LAYERS = [
  { fill: "var(--wet)", y: 24 },
  { fill: "var(--foam)", y: 8 },
  { fill: "var(--water)", y: -8 },
] as const;

export function Shore({ className = "top-0 h-[29%]" }: { className?: string }) {
  return (
    <div data-beach="sea" aria-hidden className={`absolute inset-x-0 bg-(--water) ${className}`}>
      <div className="absolute inset-x-0 top-[calc(100%-18px)] h-[70px] motion-safe:animate-tide">
        <svg
          viewBox={`0 0 ${CREST_WIDTH} 70`}
          preserveAspectRatio="none"
          className="h-full w-[3840px] max-w-none overflow-visible motion-safe:animate-swell"
        >
          {LAYERS.map(({ fill, y }) => (
            <path key={fill} d={shape} fill={fill} transform={`translate(0 ${y})`} />
          ))}
        </svg>
      </div>
    </div>
  );
}
