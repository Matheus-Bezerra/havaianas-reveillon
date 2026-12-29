const STORE = "https://havaianas.com.br";
const FILES = `${STORE}/cdn/shop/files`;

export const PRODUCTS = [
  {
    id: "brasil-logo-azul",
    name: "Chinelo Havaianas Brasil Logo",
    color: "Azul Naval",
    page: `${STORE}/products/chinelo-havaianas-brasil-logo-4110850-2711`,
    url: `${FILES}/4110850-brasil-logo-2711-0_a72664d2-aa68-489b-9e3a-0aa0e613ea62.jpg`,
    cut: { whiteFrom: 243, minHole: 700, soften: 2 },
  },
  {
    id: "brasil-logo-branco",
    name: "Chinelo Havaianas Brasil Logo",
    color: "Branco",
    page: `${STORE}/products/chinelo-havaianas-brasil-logo-4110850-0001`,
    url: `${FILES}/4110850-brasil-logo-0001-0_cdb76ee2-83c9-42ec-a5c2-b1ecfc76095a.jpg`,
    cut: { whiteFrom: 243, minHole: 700, soften: 2 },
  },
  {
    id: "brasil-logo-amarelo-pop",
    name: "Chinelo Havaianas Brasil Logo",
    color: "Amarelo Pop",
    page: `${STORE}/products/chinelo-havaianas-brasil-logo-4110850-1740`,
    url: `${FILES}/4110850-brasil-logo-1740-0_19ddae3c-b404-42ab-bbea-c47a284e2870.jpg`,
    cut: { whiteFrom: 170, minHole: 100, soften: 1 },
  },
  {
    id: "brasil-logo-verde",
    name: "Chinelo Havaianas Brasil Logo",
    color: "Verde",
    page: `${STORE}/products/chinelo-havaianas-brasil-logo-4110850_2079`,
    url: `${FILES}/4110850-2079-brasil-logo-0.png`,
  },
  {
    id: "top-vermelho-apache",
    name: "Chinelo Havaianas Top",
    color: "Vermelho Apache",
    page: `${STORE}/products/chinelo-havaianas-top-4000029-1440`,
    url: `${FILES}/4000029-1440-top-0.png`,
  },
  {
    id: "top-glow-creme",
    singleOnly: true,
    name: "Chinelo Havaianas Top Glow",
    color: "Creme",
    page: `${STORE}/products/chinelo-havaianas-top-glow-4150163_9256`,
    url: `${FILES}/4150163-9256-top-glow-0.png`,
  },
  {
    id: "surfer-coast-novo-grafite",
    name: "Chinelo Havaianas Surfer Coast",
    color: "Novo Grafite",
    page: `${STORE}/products/chinelo-havaianas-surfer-coast-4150257_0790`,
    url: `${FILES}/4150257-0790-surfer-coast-0.png`,
  },
];

export const AUDIENCE_PRODUCTS = [
  {
    id: "farm-porcelana",
    audience: "mulher",
    name: "Chinelo Havaianas Farm Rio Porcelana de Flor",
    color: "Branco",
    page: `${STORE}/products/chinelo-havaianas-farm-rio-porcelana-de-flor-4150893_0001`,
    url: `${FILES}/tbd-0001-0-Copia.png`,
  },
  {
    id: "max-comfort-cinza",
    audience: "homem",
    name: "Chinelo Havaianas (modelo a confirmar, parecido com o Top Max Comfort)",
    color: "Cinza",
    page: "não encontrada no site oficial",
    extension: ".png",
    cut: { whiteFrom: 245, minHole: 60, soften: 1 },
  },
  {
    id: "disney-stitch",
    audience: "infantil",
    name: "Chinelo Havaianas Top Disney Classicos Stitch",
    color: "Creme",
    page: `${STORE}/products/chinelo-havaianas-top-disney-classicos-stitch-4148941_9256`,
    url: `${FILES}/4148941-9256-top-disney-classics-0.png`,
  },
  {
    id: "kit-nautical-bolsa",
    audience: "kits",
    name: "Kit Havaianas: Chinelo Nautical Breeze + Bolsa de Praia",
    color: "—",
    page: `${STORE}/products/kit-havaianas-para-presente-chinelo-top-nautical-breeze-bolsa-havaianas-print`,
    url: `${FILES}/kit-top-nautical-bolsa-praia-frevo.jpg`,
    cut: { whiteFrom: 238, minHole: 700, soften: 2 },
  },
];

export const ROW_SOLES = {
  "surfer-coast-novo-grafite": "#C9B594",
  "brasil-logo-azul": "#2B3C9B",
  "brasil-logo-amarelo-pop": "#F8B22C",
  "brasil-logo-branco": "#D9DAD3",
  "top-vermelho-apache": "#C8404A",
  "brasil-logo-verde": "#217C3E",
  "top-glow-creme": "#E9DDB0",
};

export const HERO_VIEWS = { top: "chinelo-cima", sole: "chinelo-sola" };
