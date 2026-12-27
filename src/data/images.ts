import type { HeroImages, PairImages } from "./types";

export const PAIR_IMAGES = {
  "top-branco": {
    pair: {
      src: "/img/pares/top-branco-par.webp",
      width: 844,
      height: 1056,
    },
    single: {
      src: "/img/pares/top-branco-pe.webp",
      width: 404,
      height: 1054,
    },
  },
  "top-amarelo-pop": {
    pair: {
      src: "/img/pares/top-amarelo-pop-par.webp",
      width: 842,
      height: 1061,
    },
    single: {
      src: "/img/pares/top-amarelo-pop-pe.webp",
      width: 400,
      height: 1060,
    },
  },
  "top-vermelho-apache": {
    pair: {
      src: "/img/pares/top-vermelho-apache-par.webp",
      width: 956,
      height: 1200,
    },
    single: {
      src: "/img/pares/top-vermelho-apache-pe.webp",
      width: 460,
      height: 1200,
    },
  },
  "top-verde-patria": {
    pair: {
      src: "/img/pares/top-verde-patria-par.webp",
      width: 842,
      height: 1056,
    },
    single: {
      src: "/img/pares/top-verde-patria-pe.webp",
      width: 401,
      height: 1051,
    },
  },
  "top-max-comfort-branco": {
    pair: {
      src: "/img/pares/top-max-comfort-branco-par.webp",
      width: 956,
      height: 1200,
    },
    single: {
      src: "/img/pares/top-max-comfort-branco-pe.webp",
      width: 462,
      height: 1200,
    },
  },
  "top-glow-creme": {
    pair: {
      src: "/img/pares/top-glow-creme-par.webp",
      width: 960,
      height: 1200,
    },
    single: {
      src: "/img/pares/top-glow-creme-pe.webp",
      width: 460,
      height: 1200,
    },
  },
  "surfer-coast-novo-grafite": {
    pair: {
      src: "/img/pares/surfer-coast-novo-grafite-par.webp",
      width: 989,
      height: 1200,
    },
    single: {
      src: "/img/pares/surfer-coast-novo-grafite-pe.webp",
      width: 475,
      height: 1200,
    },
  },
} as const satisfies Record<string, PairImages>;

export const HERO_IMAGES: HeroImages = {
  top: {
    src: "/img/chinelo/chinelo-cima.webp",
    width: 526,
    height: 1371,
  },
  sole: {
    src: "/img/chinelo/chinelo-sola.webp",
    width: 600,
    height: 1494,
  },
  heel: {
    src: "/img/chinelo/chinelo-calcanhar.webp",
    width: 897,
    height: 1487,
  },
};
