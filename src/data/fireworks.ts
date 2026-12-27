import type { PairImageId, WishId } from "./types";

export const FIREWORKS = {
  id: "fogos",
  title: "Estilingue de chinelo",
  lead: "Puxe a tira para baixo e solte os fogos.",
  handle: "Puxar a tira e soltar os fogos",
  closing: "Bom dia, ano novo!",
  again: "Anoitecer de novo",
} as const;

export const NIGHT_COLORS = {
  water: "#123A66",
  foam: "#B9CBE6",
  sand: "#4C5A80",
  wet: "#3A4769",
  mound: "#6B7AA3",
  shade: "#36425F",
} as const;

export const NIGHT_SKY = "#07162B";

export const DAWN_RINGS = [
  { color: "#8FD3F4", reach: 1.04 },
  { color: "#FFC3B0", reach: 0.82 },
  { color: "#FF9A5C", reach: 0.6 },
  { color: "#FFC629", reach: 0.4 },
  { color: "#FFF3C4", reach: 0.24 },
] as const;

export type Powder = { image: PairImageId; color: string; accent: string };

type Spot = { x: number; y: number };

export type WishShot = Powder & { id: WishId; ink: string; wide: Spot; tall: Spot };

export const WISH_SHOTS: readonly WishShot[] = [
  {
    id: "paz",
    ink: "#FFFFFF",
    image: "brasil-logo-branco",
    color: "#4C8DFF",
    accent: "#F7F3E8",
    wide: { x: 24, y: 17 },
    tall: { x: 28, y: 10 },
  },
  {
    id: "dinheiro",
    ink: "#FFC629",
    image: "brasil-logo-amarelo-pop",
    color: "#FFC629",
    accent: "#1E8A4A",
    wide: { x: 72, y: 15 },
    tall: { x: 58, y: 19 },
  },
  {
    id: "paixao",
    ink: "#FF4055",
    image: "top-vermelho-apache",
    color: "#FF4055",
    accent: "#FFC629",
    wide: { x: 23, y: 40 },
    tall: { x: 38, y: 28 },
  },
  {
    id: "esperanca",
    ink: "#54CC74",
    image: "brasil-logo-verde",
    color: "#54CC74",
    accent: "#FFDD55",
    wide: { x: 76, y: 39 },
    tall: { x: 50, y: 37 },
  },
];

export const FINALE_COLORS: readonly Omit<Powder, "image">[] = [
  { color: "#FFC629", accent: "#1E8A4A" },
  { color: "#FF4055", accent: "#FFC629" },
  { color: "#5B8CFF", accent: "#F7F3E8" },
  { color: "#54CC74", accent: "#FFDD55" },
  { color: "#F7F3E8", accent: "#4C8DFF" },
];
