export type Theme = {
  bg: string;
  bg2: string;
  fg: string;
  accent: string;
  on: string;
};

export type WishId = "paz" | "dinheiro" | "paixao" | "esperanca";

export type Wish = {
  id: WishId;
  label: string;
  product: string;
  colorName: string;
  href: string;
  verifiedAt: string;
  color: string;
  on: string;
  image: FullPairId;
};

export type ImageAsset = {
  src: string;
  width: number;
  height: number;
};

export type PairImages = {
  pair?: ImageAsset;
  single: ImageAsset;
};

export type HeroImages = {
  top: ImageAsset;
  sole: ImageAsset;
};

export type OutlineRow = readonly [y: number, left: number, right: number];

export type StrapStation = readonly [
  frontX: number,
  frontY: number,
  frontZ: number,
  backX: number,
  backY: number,
  backZ: number,
  thickness: number,
];

export type SlipperTextures = {
  footbed: string;
  footbedNormal: string;
  sole: string;
  soleNormal: string;
  strap: string;
  strapNormal: string;
};

export type SlipperScan = {
  width: number;
  height: number;
  outline: readonly OutlineRow[];
  strap: {
    left: readonly StrapStation[];
    right: readonly StrapStation[];
    crotch: number;
    plain: readonly [x: number, y: number];
  };
  holes: readonly (readonly [x: number, y: number, radius: number])[];
  textures: SlipperTextures;
  colors: { footbed: string; sole: string; strap: string };
};

export type PairImageId =
  | "brasil-logo-azul"
  | "brasil-logo-branco"
  | "brasil-logo-amarelo-pop"
  | "top-vermelho-apache"
  | "brasil-logo-verde"
  | "surfer-coast-novo-grafite"
  | "top-glow-creme";

export type FullPairId = Exclude<PairImageId, "top-glow-creme">;

export type AudienceId = "mulher" | "homem" | "infantil" | "kits";
