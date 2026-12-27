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
};

export type ImageAsset = {
  src: string;
  width: number;
  height: number;
};

export type PairImages = {
  pair: ImageAsset;
  single: ImageAsset;
};

export type HeroImages = {
  top: ImageAsset;
  sole: ImageAsset;
  heel: ImageAsset;
};
