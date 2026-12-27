"use client";

import { useRef, type PointerEvent } from "react";

const DISTANCE = 45;

export function useDragSlides(onStep: (step: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onPointerDown: (event: PointerEvent) => {
      const control = (event.target as Element).closest("a, button");
      start.current = control ? null : { x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event: PointerEvent) => {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const x = event.clientX - from.x;
      const y = event.clientY - from.y;
      if (Math.abs(x) < DISTANCE || Math.abs(x) < Math.abs(y)) return;
      onStep(x < 0 ? 1 : -1);
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}
