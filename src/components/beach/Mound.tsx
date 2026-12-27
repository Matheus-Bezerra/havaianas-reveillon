import type { CSSProperties } from "react";

export function Mound({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      data-beach="mound"
      viewBox="0 0 100 30"
      className={`absolute overflow-visible ${className}`}
      style={style}
    >
      <path
        d="M0 22 C10 6 24 12 34 7 S58 9 68 5 S92 8 100 22 C84 32 16 32 0 22Z"
        fill="var(--shade)"
      />
      <path
        d="M3 20 C12 7 25 13 35 9 S57 11 67 7 S88 9 94 19 C78 27 18 27 3 20Z"
        fill="var(--mound)"
      />
    </svg>
  );
}
