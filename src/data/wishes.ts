import type { Wish } from "./types";

const PRODUCT = "Chinelo Havaianas Top";
const PRODUCT_URL = "https://havaianas.com.br/products/chinelo-havaianas-top-4000029-";
const VERIFIED_AT = "2026-12-26";

export const WISHES: readonly Wish[] = [
  {
    id: "paz",
    label: "Paz",
    product: "Chinelo Havaianas Brasil Logo",
    colorName: "Branco",
    href: "https://havaianas.com.br/products/chinelo-havaianas-brasil-logo-4110850-0001",
    verifiedAt: "2026-12-27",
    color: "#F1F1EC",
    on: "#07162B",
    image: "brasil-logo-branco",
  },
  {
    id: "dinheiro",
    label: "Dinheiro",
    product: "Chinelo Havaianas Brasil Logo",
    colorName: "Amarelo Pop",
    href: "https://havaianas.com.br/products/chinelo-havaianas-brasil-logo-4110850-1740",
    verifiedAt: "2026-12-27",
    color: "#F8B22C",
    on: "#07162B",
    image: "brasil-logo-amarelo-pop",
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
    image: "top-vermelho-apache",
  },
  {
    id: "esperanca",
    label: "Esperança",
    product: "Chinelo Havaianas Brasil Logo",
    colorName: "Verde",
    href: "https://havaianas.com.br/products/chinelo-havaianas-brasil-logo-4110850_2079",
    verifiedAt: "2026-12-27",
    color: "#217C3E",
    on: "#FFFFFF",
    image: "brasil-logo-verde",
  },
];
