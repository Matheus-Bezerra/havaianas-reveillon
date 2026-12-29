import { SLIPPER_SCAN } from "@/data/slipper-scan";
import type { SlipperTextures } from "@/data/types";

export const LIGHT_SCREEN = "(width < 900px)";
export const FULL_SCREEN = "(width >= 900px)";

export function lightTexture(source: string): string {
  return source.replace("/3d/", "/3d/leve/");
}

export function screenTexture(name: keyof SlipperTextures): string {
  const source = SLIPPER_SCAN.textures[name];
  return window.matchMedia(LIGHT_SCREEN).matches ? lightTexture(source) : source;
}
