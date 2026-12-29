import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { AUDIENCE_PRODUCTS, PRODUCTS } from "./images-manifest.mjs";
import { CREDITS, originalPath, PRODUCTS_DIR } from "./images.mjs";

const USER_AGENT = "concept-portfolio-image-fetch/1.0";
const DELAY_MS = 1200;
const AI_HEADING = "## Imagens geradas por IA";

const today = new Date().toLocaleDateString("sv-SE");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function download(product) {
  const response = await fetch(product.url, {
    headers: { "User-Agent": USER_AGENT, Accept: "image/png,image/jpeg" },
  });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.startsWith("image/")) {
    throw new Error(`${product.id}: resposta ${response.status} (${type})`);
  }
  await writeFile(originalPath(product), Buffer.from(await response.arrayBuffer()));
}

await mkdir(PRODUCTS_DIR, { recursive: true });

const rows = [];
for (const [index, product] of [...PRODUCTS, ...AUDIENCE_PRODUCTS].entries()) {
  if (index > 0) await sleep(DELAY_MS);
  if (product.url) await download(product);
  const { width, height } = await sharp(originalPath(product)).metadata();
  rows.push(
    `| ${product.id} | ${product.name} | ${product.color} | ${product.page} | ${product.url ?? "arquivo enviado por Matheus"} | ${width}×${height} | ${today} |`,
  );
  console.log(`✓ ${product.id} (${width}×${height})`);
}

const previous = existsSync(CREDITS) ? await readFile(CREDITS, "utf8") : "";
const aiStart = previous.indexOf(AI_HEADING);
const aiSection = aiStart >= 0 ? previous.slice(aiStart) : `${AI_HEADING}\n\n(nenhuma)\n`;

await writeFile(
  CREDITS,
  `# Créditos e origem das imagens

Experiência conceitual independente para portfólio. Sem vínculo ou aprovação da Havaianas.
Marcas e fotos pertencem aos respectivos titulares. Site em \`noindex\`.
Recortes feitos por \`pnpm images:process\` a partir dos originais baixados por \`pnpm images:download\`.

## Fotos de produto (site oficial)

| Arquivo | Produto | Cor | Página | Imagem | Original | Data |
|---|---|---|---|---|---|---|
${rows.join("\n")}

${aiSection}`,
);
