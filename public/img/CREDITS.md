# Créditos e origem das imagens

Experiência conceitual independente para portfólio. Sem vínculo ou aprovação da Havaianas.
Marcas e fotos pertencem aos respectivos titulares. Site em `noindex`.
Recortes feitos por `pnpm images:process` a partir dos originais baixados por `pnpm images:download`.

## Fotos de produto (site oficial)

| Arquivo | Produto | Cor | Página | Imagem | Original | Data |
|---|---|---|---|---|---|---|
| top-branco | Chinelo Havaianas Top | Branco | https://havaianas.com.br/products/chinelo-havaianas-top-4000029-0001 | https://havaianas.com.br/cdn/shop/files/4000029-top-0001-0_9b3d2fce-8d29-4003-8c32-63a8852cdaa5.jpg | 1080×1080 | 2026-12-26 |
| top-amarelo-pop | Chinelo Havaianas Top | Amarelo Pop | https://havaianas.com.br/products/chinelo-havaianas-top-4000029-1740 | https://havaianas.com.br/cdn/shop/files/4000029-top-1740-0_f7e3bd70-7b75-4091-8a36-ef3650af02e4.jpg | 1080×1080 | 2026-12-26 |
| top-vermelho-apache | Chinelo Havaianas Top | Vermelho Apache | https://havaianas.com.br/products/chinelo-havaianas-top-4000029-1440 | https://havaianas.com.br/cdn/shop/files/4000029-1440-top-0.png | 1400×1400 | 2026-12-26 |
| top-verde-patria | Chinelo Havaianas Top | Verde Pátria | https://havaianas.com.br/products/chinelo-havaianas-top-4000029-2703 | https://havaianas.com.br/cdn/shop/files/4000029-top-2703-0_28bc6d2a-3b26-49a9-8ac5-e21c68e5cb8b.jpg | 1080×1080 | 2026-12-26 |
| top-max-comfort-branco | Chinelo Havaianas Top Max Comfort | Branco | https://havaianas.com.br/products/chinelo-havaianas-top-max-comfort-4148608_7854 | https://havaianas.com.br/cdn/shop/files/4148608-7854-top-max-comfort-0.png | 1400×1400 | 2026-12-26 |
| top-glow-creme | Chinelo Havaianas Top Glow | Creme | https://havaianas.com.br/products/chinelo-havaianas-top-glow-4150163_9256 | https://havaianas.com.br/cdn/shop/files/4150163-9256-top-glow-0.png | 1400×1400 | 2026-12-26 |
| surfer-coast-novo-grafite | Chinelo Havaianas Surfer Coast | Novo Grafite | https://havaianas.com.br/products/chinelo-havaianas-surfer-coast-4150257_0790 | https://havaianas.com.br/cdn/shop/files/4150257-0790-surfer-coast-0.png | 1400×1400 | 2026-12-26 |

## Imagens geradas por IA

Chinelo da hero: Top Max Comfort cinza com logo laranja, de Matheus Bezerra. Geradas por IA (Codex) em 2026-12-26, com aprovação de Matheus.

| Arquivo | Vista | Base |
|---|---|---|
| chinelo/chinelo-cima | De cima | Foto oficial de top-max-comfort-branco, recolorida por IA com as cores do chinelo real |
| chinelo/chinelo-sola | Sola | Gerada por IA a partir de foto do chinelo real e de foto de loja do mesmo modelo, usada só como referência |
| chinelo/chinelo-calcanhar | Calcanhar | Gerada por IA a partir de fotos do chinelo real e da foto oficial do modelo branco |

### Texturas do chinelo 3D

Feitas por `pnpm images:slipper` a partir das vistas de cima e da sola acima. A parte da palmilha escondida pela tira é
reconstruída com trechos da própria imagem, e o relevo é estimado pela luz da foto.

| Arquivo | Base |
|---|---|
| chinelo/3d/palmilha e palmilha-relevo | chinelo-cima |
| chinelo/3d/tira e tira-relevo | chinelo-cima |
| chinelo/3d/sola e sola-relevo | chinelo-sola |

## Logo

Marca registrada da Havaianas, usada só para identificar o conceito. Vetor do cabeçalho de https://havaianas.com.br, consultado
em 2026-12-26 e guardado em `src/data/brand-logo.ts`, sem a assinatura "Original do Brasil desde 1962".

## Dublê do chinelo (abertura da hero)

`chinelo/duble/largo.webp` e `chinelo/duble/alto.webp`: capturas do próprio chinelo 3D do site, geradas por
`node scripts/render-stand-in.mjs <url do site rodando>`. Gerar de novo sempre que o modelo, a luz ou o
enquadramento mudarem.
