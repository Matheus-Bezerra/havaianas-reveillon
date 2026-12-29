import { DUSK_COLORS } from "./audience";
import type { PairImageId, WishId } from "./types";

export const FIREWORKS = {
  id: "fogos",
  title: "Estilingue de chinelo",
  lead: "Puxe a tira para baixo e solte os fogos.",
  handle: "Puxar a tira e soltar os fogos",
  closing: "Virou!",
  again: "Lançar de novo",
} as const;

export const NIGHT_COLORS = {
  water: "#1B5C96",
  foam: DUSK_COLORS.foam,
  sand: DUSK_COLORS.sand,
  wet: DUSK_COLORS.wet,
  mound: "#F2DBB4",
  shade: "#C59A66",
} as const;

export const NIGHT_SKY = "#07162B";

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
