export const HERO = {
  before: {
    title: "Chinelo virado, não!",
    words: ["ANO", "VELHO"],
    action: "Desvirar o chinelo",
    scene: "Chinelo Havaianas Brasil Logo branco virado, com a sola para cima",
  },
  after: {
    title: "Desvira que o ano vira.",
    words: ["ANO", "NOVO"],
    scene: "Chinelo Havaianas Brasil Logo branco com a bandeira do Brasil, desvirado",
  },
} as const;

export const HERO_STRIKER = "brasil-logo-amarelo-pop";

export const HERO_STAND_IN = {
  media: "(min-aspect-ratio: 1/1)",
  wide: { src: "/img/chinelo/duble/branco-largo.webp", width: 1500, height: 1500 },
  tall: { src: "/img/chinelo/duble/branco-alto.webp", width: 900, height: 1500 },
} as const;

export const STUDIO_LIGHT = {
  key: { color: "#FFF8F0", intensity: 1.5 },
  rim: { color: "#F4F4F2", intensity: 0.9 },
  room: { floor: "#8C8A86", sky: "#F1F1EF", warm: "#FFF4E6", cool: "#E6E7E6" },
} as const;

export type HeroSide = keyof typeof HERO;

type FlyingSlipper = {
  image:
    "brasil-logo-azul" | "brasil-logo-amarelo-pop" | "top-vermelho-apache" | "brasil-logo-verde";
  left: string;
  top: string;
  height: number;
  turn: number;
  blur: number;
  front: boolean;
};

export const FLYING_SLIPPERS: Record<HeroSide, readonly FlyingSlipper[]> = {
  before: [
    {
      image: "brasil-logo-amarelo-pop",
      left: "-2%",
      top: "-15%",
      height: 34,
      turn: 142,
      blur: 0,
      front: false,
    },
    {
      image: "brasil-logo-azul",
      left: "27%",
      top: "-12%",
      height: 26,
      turn: -118,
      blur: 0,
      front: false,
    },
    {
      image: "brasil-logo-verde",
      left: "71%",
      top: "-10%",
      height: 32,
      turn: 158,
      blur: 0,
      front: false,
    },
    {
      image: "brasil-logo-azul",
      left: "93%",
      top: "36%",
      height: 32,
      turn: -152,
      blur: 0,
      front: false,
    },
    {
      image: "brasil-logo-verde",
      left: "-4%",
      top: "50%",
      height: 44,
      turn: -146,
      blur: 2,
      front: true,
    },
    {
      image: "brasil-logo-amarelo-pop",
      left: "87%",
      top: "68%",
      height: 46,
      turn: 128,
      blur: 2,
      front: true,
    },
  ],
  after: [
    {
      image: "brasil-logo-verde",
      left: "-1%",
      top: "-9%",
      height: 30,
      turn: -38,
      blur: 0,
      front: false,
    },
    {
      image: "brasil-logo-azul",
      left: "22%",
      top: "-9%",
      height: 24,
      turn: 24,
      blur: 0,
      front: false,
    },
    {
      image: "top-vermelho-apache",
      left: "79%",
      top: "-9%",
      height: 28,
      turn: 52,
      blur: 0,
      front: false,
    },
    {
      image: "brasil-logo-amarelo-pop",
      left: "93%",
      top: "34%",
      height: 34,
      turn: -18,
      blur: 0,
      front: false,
    },
    {
      image: "brasil-logo-azul",
      left: "88%",
      top: "66%",
      height: 46,
      turn: 34,
      blur: 2,
      front: true,
    },
    {
      image: "top-vermelho-apache",
      left: "-3%",
      top: "52%",
      height: 44,
      turn: 28,
      blur: 2,
      front: true,
    },
    {
      image: "brasil-logo-verde",
      left: "66%",
      top: "80%",
      height: 26,
      turn: -64,
      blur: 0,
      front: false,
    },
  ],
};
