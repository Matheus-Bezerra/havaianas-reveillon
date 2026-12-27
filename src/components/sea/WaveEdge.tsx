import { CREST, CREST_WIDTH } from "@/lib/sea/crest";

const shape = `${CREST} V70 H0 Z`;

export function WaveEdge() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-14 overflow-hidden"
    >
      <svg
        viewBox={`0 0 ${CREST_WIDTH} 70`}
        preserveAspectRatio="none"
        className="h-full w-[3840px] max-w-none motion-safe:animate-swell"
      >
        <path d={shape} fill="#FFFFFF" />
        <path d={shape} fill="var(--water)" transform="translate(0 14)" />
      </svg>
    </div>
  );
}
