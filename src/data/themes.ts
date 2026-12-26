import type { Theme } from "./types";

export const THEMES = {
  night: { bg: "#07162B", bg2: "#0D2A4A", fg: "#F7F3E8", accent: "#F6C21C", on: "#07162B" },
  day: { bg: "#F7F3E8", bg2: "#E9D3A8", fg: "#07162B", accent: "#D7001F", on: "#FFFFFF" },
} as const satisfies Record<string, Theme>;
