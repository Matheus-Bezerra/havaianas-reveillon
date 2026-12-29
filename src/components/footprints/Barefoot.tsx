const TOES = [
  [12, 12, 7.5, 10],
  [23.5, 8.5, 4.6, 6.4],
  [31.5, 12, 4.1, 5.6],
  [38, 17.5, 3.7, 5],
  [43, 25, 3.3, 4.4],
] as const;

export const BAREFOOT_ID = "pe-descalco";

export function BarefootShape() {
  return (
    <svg aria-hidden className="absolute size-0">
      <symbol id={BAREFOOT_ID} viewBox="0 0 50 110">
        <path d="M7 37 C10 24 40 26 44 40 C47 54 40 62 38 74 C38 86 40 108 25 108 C10 108 11 90 13 78 C15 64 3 52 7 37Z" />
        {TOES.map(([cx, cy, rx, ry]) => (
          <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} />
        ))}
      </symbol>
    </svg>
  );
}

export function Barefoot() {
  return (
    <svg
      data-steps="print"
      viewBox="0 0 50 114"
      className="invisible absolute top-0 left-0 w-auto will-change-transform"
    >
      <use
        href={`#${BAREFOOT_ID}`}
        y="4"
        width="50"
        height="110"
        fill="#FFF3D6"
        fillOpacity="0.5"
      />
      <use href={`#${BAREFOOT_ID}`} width="50" height="110" fill="#8A5A34" fillOpacity="0.62" />
    </svg>
  );
}
