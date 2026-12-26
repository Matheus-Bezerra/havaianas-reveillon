import { OFFICIAL } from "./links";

export const SITE = {
  name: "Havaianas Réveillon · experiência conceitual",
  shortName: "Havaianas Réveillon",
  description:
    "Experiência conceitual independente de Réveillon para a Havaianas. Projeto de portfólio, sem vínculo ou aprovação da marca.",
  author: "Matheus Bezerra",
  handle: "@dev.matheusbezerra",
} as const;

export const NAV = {
  skip: "Pular para o conteúdo",
} as const;

export const NOTICE = {
  text: "Protótipo de portfólio: experiência conceitual independente, sem vínculo ou aprovação da Havaianas.",
  link: { label: "Site oficial", href: OFFICIAL.home },
  newTab: "(abre em nova aba)",
} as const;

export const FOOTER = {
  credit: `Conceito por ${SITE.author} · ${SITE.handle}`,
  rights: "Marcas e fotos pertencem aos respectivos titulares.",
} as const;
