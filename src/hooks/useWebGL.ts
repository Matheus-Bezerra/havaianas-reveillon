"use client";

import { useSyncExternalStore } from "react";

let supported: boolean | null = null;

function detect(): boolean {
  if (supported !== null) return supported;
  const context = document.createElement("canvas").getContext("webgl2");
  supported = context !== null;
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return supported;
}

const subscribe = () => () => undefined;

export function useWebGL(): boolean | null {
  return useSyncExternalStore<boolean | null>(subscribe, detect, () => null);
}
