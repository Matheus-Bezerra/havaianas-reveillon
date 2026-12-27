import type { WishId } from "./types";

export const WALK = {
  title: "Qual é o seu desejo?",
  buy: "Quero a minha",
  buyNote: "abre o site oficial em outra aba",
} as const;

export const WALK_COLORS: Record<WishId, { bg: string; fg: string }> = {
  paz: { bg: "#8FD3F4", fg: "#07162B" },
  dinheiro: { bg: "#FFDD55", fg: "#07162B" },
  paixao: { bg: "#8F0A20", fg: "#F7F3E8" },
  esperanca: { bg: "#8FD46A", fg: "#07162B" },
};
