import type { AudienceId, HeroImages, ImageAsset, PairImages } from "./types";

export const PAIR_IMAGES = {
  "brasil-logo-azul": {
    pair: {
      src: "/img/pares/brasil-logo-azul-par.webp",
      width: 856,
      height: 1070,
    },
    single: {
      src: "/img/pares/brasil-logo-azul-pe.webp",
      width: 410,
      height: 1069,
    },
  },
  "brasil-logo-branco": {
    pair: {
      src: "/img/pares/brasil-logo-branco-par.webp",
      width: 843,
      height: 1057,
    },
    single: {
      src: "/img/pares/brasil-logo-branco-pe.webp",
      width: 398,
      height: 1046,
    },
  },
  "brasil-logo-amarelo-pop": {
    pair: {
      src: "/img/pares/brasil-logo-amarelo-pop-par.webp",
      width: 841,
      height: 1057,
    },
    single: {
      src: "/img/pares/brasil-logo-amarelo-pop-pe.webp",
      width: 403,
      height: 1055,
    },
  },
  "brasil-logo-verde": {
    pair: {
      src: "/img/pares/brasil-logo-verde-par.webp",
      width: 969,
      height: 1200,
    },
    single: {
      src: "/img/pares/brasil-logo-verde-pe.webp",
      width: 457,
      height: 1200,
    },
  },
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

export const AUDIENCE_IMAGES: Record<AudienceId, ImageAsset> = {
  mulher: {
    src: "/img/pares/farm-porcelana.webp",
    width: 784,
    height: 988,
  },
  homem: {
    src: "/img/pares/max-comfort-cinza.webp",
    width: 960,
    height: 1200,
  },
  infantil: {
    src: "/img/pares/disney-stitch.webp",
    width: 957,
    height: 1200,
  },
  kits: {
    src: "/img/pares/kit-nautical-bolsa.webp",
    width: 1152,
    height: 875,
  },
};

export const HERO_IMAGES: HeroImages = {
  top: {
    src: "/img/chinelo/chinelo-cima.webp",
    width: 526,
    height: 1400,
  },
  sole: {
    src: "/img/chinelo/chinelo-sola.webp",
    width: 526,
    height: 1400,
  },
};
