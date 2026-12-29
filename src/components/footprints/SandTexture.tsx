const RIPPLES = [
  { x: 40, y: 214, size: 0.8, turn: -4 },
  { x: 388, y: 172, size: 0.55, turn: 3 },
  { x: 1010, y: 196, size: 0.7, turn: -2 },
  { x: 1262, y: 128, size: 0.9, turn: 4 },
  { x: 596, y: 408, size: 0.6, turn: -5 },
  { x: 762, y: 452, size: 0.45, turn: 4 },
  { x: 1120, y: 690, size: 1, turn: -3 },
  { x: 640, y: 716, size: 0.75, turn: 2 },
  { x: 214, y: 742, size: 0.95, turn: 5 },
  { x: 30, y: 634, size: 0.5, turn: -6 },
] as const;

const RIPPLE = "M0 0C44 -17 74 17 126 2S196 -10 214 3";

export function SandTexture() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 bg-[url(/img/areia-graos.svg)] mask-[linear-gradient(transparent,#000_14%,#000_82%,transparent)] bg-size-[320px]"
    >
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
      >
        {RIPPLES.map(({ x, y, size, turn }) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
            <path d={RIPPLE} stroke="#FFF3D6" strokeOpacity="0.32" transform="translate(0 6)" />
            <path d={RIPPLE} stroke="#8A5A34" strokeOpacity="0.12" />
          </g>
        ))}
      </svg>
    </div>
  );
}
