import type { Wish } from "./types";

const PRODUCT = "Chinelo Havaianas Top";
const PRODUCT_URL = "https://havaianas.com.br/products/chinelo-havaianas-top-4000029-";
const VERIFIED_AT = "2026-12-26";

export const WISHES: readonly Wish[] = [
  {
    id: "paz",
    label: "Paz",
    product: PRODUCT,
    colorName: "Branco",
    href: `${PRODUCT_URL}0001`,
    verifiedAt: VERIFIED_AT,
    color: "#F1F1EC",
    on: "#07162B",
  },
  {
    id: "dinheiro",
    label: "Dinheiro",
    product: PRODUCT,
    colorName: "Amarelo Pop",
    href: `${PRODUCT_URL}1740`,
    verifiedAt: VERIFIED_AT,
    color: "#F8B22C",
    on: "#07162B",
  },
  {
    id: "paixao",
    label: "Paixão",
    product: PRODUCT,
    colorName: "Vermelho Apache",
    href: `${PRODUCT_URL}1440`,
    verifiedAt: VERIFIED_AT,
    color: "#C8102E",
    on: "#FFFFFF",
  },
  {
    id: "esperanca",
    label: "Esperança",
    product: PRODUCT,
    colorName: "Verde Pátria",
    href: `${PRODUCT_URL}2703`,
    verifiedAt: VERIFIED_AT,
    color: "#217C3E",
    on: "#FFFFFF",
  },
];
