import { OFFICIAL } from "./links";
import type { AudienceId } from "./types";

export const AUDIENCE = {
  id: "publicos",
  title: "Tem pra todo pé",
  lead: "Siga as pegadas até o seu par.",
  open: "Ver coleção",
  openNote: "abre o site oficial em outra aba",
} as const;

export const DUSK_COLORS = {
  sand: "#EE9F78",
  water: "#4FA9CF",
  foam: "#F7F3E8",
  wet: "#C9775A",
} as const;

export type Point = { x: number; y: number };

export type Route = readonly [from: Point, leave: Point, arrive: Point];

export type Walker = {
  id: AudienceId;
  label: string;
  href: string;
  size: number;
  foot: number;
  wobble: number;
  people: 1 | 2;
  wide: Point;
  tall: Point;
  wideRoute: Route;
  tallRoute: Route;
};

export const WALKERS: readonly Walker[] = [
  {
    id: "mulher",
    label: "Mulher",
    href: OFFICIAL.women,
    size: 0.94,
    foot: 0.29,
    wobble: 0,
    people: 1,
    wide: { x: 14, y: 56 },
    tall: { x: 27, y: 37 },
    wideRoute: [
      { x: 41, y: 108 },
      { x: 39, y: 72 },
      { x: 14, y: 112 },
    ],
    tallRoute: [
      { x: 45, y: 106 },
      { x: 47, y: 62 },
      { x: 36, y: 60 },
    ],
  },
  {
    id: "homem",
    label: "Homem",
    href: OFFICIAL.men,
    size: 1,
    foot: 0.34,
    wobble: 0,
    people: 1,
    wide: { x: 38, y: 56 },
    tall: { x: 73, y: 37 },
    wideRoute: [
      { x: 47, y: 108 },
      { x: 48, y: 82 },
      { x: 38, y: 96 },
    ],
    tallRoute: [
      { x: 57, y: 106 },
      { x: 53, y: 62 },
      { x: 64, y: 60 },
    ],
  },
  {
    id: "infantil",
    label: "Infantil",
    href: OFFICIAL.kids,
    size: 0.76,
    foot: 0.24,
    wobble: 0.9,
    people: 1,
    wide: { x: 62, y: 56 },
    tall: { x: 27, y: 78 },
    wideRoute: [
      { x: 53, y: 108 },
      { x: 50, y: 78 },
      { x: 62, y: 98 },
    ],
    tallRoute: [
      { x: -6, y: 96 },
      { x: 14, y: 101 },
      { x: 27, y: 100 },
    ],
  },
  {
    id: "kits",
    label: "Kits",
    href: OFFICIAL.kits,
    size: 0.7,
    foot: 0.28,
    wobble: 0,
    people: 2,
    wide: { x: 85, y: 56 },
    tall: { x: 72, y: 78 },
    wideRoute: [
      { x: 60, y: 108 },
      { x: 62, y: 72 },
      { x: 85, y: 112 },
    ],
    tallRoute: [
      { x: 106, y: 96 },
      { x: 86, y: 101 },
      { x: 72, y: 100 },
    ],
  },
];
