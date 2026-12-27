import type { Theme } from "./types";

export const THEMES = {
  night: { bg: "#07162B", bg2: "#0D2A4A", fg: "#F7F3E8", accent: "#F6C21C", on: "#07162B" },
  brand: { bg: "#C4001C", bg2: "#EE1230", fg: "#FFFFFF", accent: "#FFC629", on: "#07162B" },
  turned: { bg: "#FFC629", bg2: "#FFD95C", fg: "#07162B", accent: "#07162B", on: "#F7F3E8" },
  day: { bg: "#F7F3E8", bg2: "#E9D3A8", fg: "#07162B", accent: "#D7001F", on: "#FFFFFF" },
} as const satisfies Record<string, Theme>;
