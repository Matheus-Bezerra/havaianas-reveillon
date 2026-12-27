const TILE = "M0 34 C30 6 90 6 120 34 S210 62 240 34";
const TILES = 16;

const crest = `${TILE} ${Array.from({ length: TILES - 1 }, (_, i) => {
  const x = (i + 1) * 240;
  return `C${x + 30} 6 ${x + 90} 6 ${x + 120} 34 S${x + 210} 62 ${x + 240} 34`;
}).join(" ")}`;

const WIDTH = TILES * 240;
const shape = `${crest} V70 H0 Z`;

export function WaveEdge() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-14 overflow-hidden"
    >
      <svg
        viewBox={`0 0 ${WIDTH} 70`}
        preserveAspectRatio="none"
        className="h-full w-[3840px] max-w-none motion-safe:animate-swell"
      >
        <path d={shape} fill="#FFFFFF" />
        <path d={shape} fill="var(--water)" transform="translate(0 14)" />
      </svg>
    </div>
  );
}
