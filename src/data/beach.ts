import { OFFICIAL } from "./links";
import type { PairImageId } from "./types";

export const BEACH = {
  id: "pares",
  title: "Golzinho de chinelo",
  lead: "Toque em um par e mande a bola no meio.",
  shortcut: "Todos os pares",
  goal: "GOL!",
  kick: "Chutar no par",
  close: "Voltar pra areia",
  buy: "Quero a minha",
  buyNote: "abre o site oficial em outra aba",
  more: { label: "Ver mais no site oficial", href: OFFICIAL.originals },
} as const;

export const BEACH_COLORS = {
  water: "#095E9F",
  foam: "#F7F3E8",
  sand: "#E9D3A8",
  wet: "#D3B77F",
  mound: "#F2E0BB",
  shade: "#C7A56A",
  hole: "#A9854C",
  ink: "#07162B",
} as const;

export const BALL_COLORS = { skin: "#FFFFFF", patch: "#07162B", shade: "#07162B24" } as const;

type Spot = { x: number; y: number; depth: number };

export type BeachPair = {
  image: PairImageId;
  product: string;
  colorName: string;
  href: string;
  verifiedAt: string;
  sole: string;
  towel: { bg: string; stripe: string; fg: string };
  wide: Spot;
  tall: Spot;
};

const BRASIL_LOGO = "Chinelo Havaianas Brasil Logo";
const PRODUCTS = "https://havaianas.com.br/products/chinelo-havaianas";

export const BEACH_PAIRS: readonly BeachPair[] = [
  {
    image: "brasil-logo-amarelo-pop",
    product: BRASIL_LOGO,
    colorName: "Amarelo Pop",
    href: `${PRODUCTS}-brasil-logo-4110850-1740`,
    verifiedAt: "2026-12-27",
    sole: "#F8B22C",
    towel: { bg: "#FFDD55", stripe: "#1E6B3A", fg: "#07162B" },
    wide: { x: 21, y: 50, depth: 0.4 },
    tall: { x: 27, y: 47, depth: 0.36 },
  },
  {
    image: "brasil-logo-azul",
    product: BRASIL_LOGO,
    colorName: "Azul Naval",
    href: `${PRODUCTS}-brasil-logo-4110850-2711`,
    verifiedAt: "2026-12-27",
    sole: "#2B3C9B",
    towel: { bg: "#8FD3F4", stripe: "#26368F", fg: "#07162B" },
    wide: { x: 40, y: 47, depth: 0.37 },
    tall: { x: 73, y: 47, depth: 0.36 },
  },
  {
    image: "top-vermelho-apache",
    product: "Chinelo Havaianas Top",
    colorName: "Vermelho Apache",
    href: `${PRODUCTS}-top-4000029-1440`,
    verifiedAt: "2026-12-26",
    sole: "#C8404A",
    towel: { bg: "#8F0A20", stripe: "#FFC629", fg: "#F7F3E8" },
    wide: { x: 60, y: 47, depth: 0.37 },
    tall: { x: 23, y: 65, depth: 0.4 },
  },
  {
    image: "brasil-logo-verde",
    product: BRASIL_LOGO,
    colorName: "Verde",
    href: `${PRODUCTS}-brasil-logo-4110850_2079`,
    verifiedAt: "2026-12-27",
    sole: "#217C3E",
    towel: { bg: "#8FD46A", stripe: "#FFDD55", fg: "#07162B" },
    wide: { x: 79, y: 50, depth: 0.4 },
    tall: { x: 77, y: 65, depth: 0.4 },
  },
  {
    image: "brasil-logo-branco",
    product: BRASIL_LOGO,
    colorName: "Branco",
    href: `${PRODUCTS}-brasil-logo-4110850-0001`,
    verifiedAt: "2026-12-27",
    sole: "#E4E4DE",
    towel: { bg: "#0B6FB8", stripe: "#F7F3E8", fg: "#FFFFFF" },
    wide: { x: 12, y: 80, depth: 0.58 },
    tall: { x: 23, y: 84, depth: 0.43 },
  },
  {
    image: "surfer-coast-novo-grafite",
    product: "Chinelo Havaianas Surfer Coast",
    colorName: "Novo Grafite",
    href: `${PRODUCTS}-surfer-coast-4150257_0790`,
    verifiedAt: "2026-12-26",
    sole: "#C9B594",
    towel: { bg: "#FF8A5C", stripe: "#07162B", fg: "#07162B" },
    wide: { x: 88, y: 80, depth: 0.58 },
    tall: { x: 77, y: 84, depth: 0.43 },
  },
];
