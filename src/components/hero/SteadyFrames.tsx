"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";

const WINDOW = 40;
const SLOW_FRAME = 1 / 50;
const PAUSE = 0.2;
const SHARPNESS = [2, 1.6, 1.3, 1] as const;

export function SteadyFrames() {
  const setDpr = useThree((state) => state.setDpr);
  const sample = useRef({ frames: 0, seconds: 0, level: 0 });

  useFrame((_, delta) => {
    const current = sample.current;
    if (delta > PAUSE) return;
    current.frames++;
    current.seconds += delta;
    if (current.frames < WINDOW) return;
    const slow = current.seconds / current.frames > SLOW_FRAME;
    current.frames = 0;
    current.seconds = 0;
    if (!slow || current.level === SHARPNESS.length - 1) return;
    current.level++;
    setDpr(Math.min(window.devicePixelRatio, SHARPNESS[current.level]));
  });

  return null;
}
