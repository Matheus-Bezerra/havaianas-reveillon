import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { AUDIENCE_PRODUCTS, HERO_VIEWS, PRODUCTS } from "./images-manifest.mjs";
import { HERO_DIR, IMAGES_DATA, originalPath, PUBLIC_DIR } from "./images.mjs";

const MIN_GAP_ALPHA = 24;
const PAIR_HEIGHT = 1200;
const LIT_PERCENTILE = 0.8;

async function readRgba(file) {
  const { data, info } = await sharp(file)
    .toColourspace("srgb")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

function findBackground({ data, width, height }, { whiteFrom, minHole }) {
  const total = width * height;
  const isWhite = (index) => {
    const base = index * 4;
    return Math.min(data[base], data[base + 1], data[base + 2]) >= whiteFrom;
  };
  const seen = new Uint8Array(total);
  const background = new Uint8Array(total);
  for (let start = 0; start < total; start++) {
    if (seen[start] || !isWhite(start)) continue;
    const region = [start];
    let touchesEdge = false;
    seen[start] = 1;
    for (let cursor = 0; cursor < region.length; cursor++) {
      const index = region[cursor];
      const x = index % width;
      const y = (index - x) / width;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) touchesEdge = true;
      const neighbors = [
        x > 0 ? index - 1 : index,
        x < width - 1 ? index + 1 : index,
        y > 0 ? index - width : index,
        y < height - 1 ? index + width : index,
      ];
      for (const next of neighbors) {
        if (seen[next] || !isWhite(next)) continue;
        seen[next] = 1;
        region.push(next);
      }
    }
    if (touchesEdge || region.length >= minHole) for (const index of region) background[index] = 1;
  }
  return background;
}

async function cutWhite(image, cut) {
  const { data, width, height } = image;
  const mask = Buffer.from(findBackground(image, cut).map((value) => (value ? 0 : 255)));
  const smooth = await sharp(mask, { raw: { width, height, channels: 1 } })
    .blur(cut.soften)
    .extractChannel(0)
    .raw()
    .toBuffer();
  for (let index = 0; index < mask.length; index++) {
    const alpha = Math.max(0, Math.min(1, (smooth[index] / 255 - 0.55) / 0.4));
    const base = index * 4;
    if (alpha > 0 && alpha < 1) {
      for (let channel = 0; channel < 3; channel++) {
        const value = (data[base + channel] - 255 * (1 - alpha)) / alpha;
        data[base + channel] = Math.max(0, Math.min(255, Math.round(value)));
      }
    }
    data[base + 3] = Math.round(alpha * 255);
  }
}

function columnsWithInk({ data, width, height }) {
  return Array.from({ length: width }, (_, x) => {
    for (let y = 0; y < height; y++) if (data[(y * width + x) * 4 + 3] > MIN_GAP_ALPHA) return true;
    return false;
  });
}

function gapBetweenFeet(image) {
  const ink = columnsWithInk(image);
  const middle = Math.floor(image.width / 2);
  for (let offset = 0; offset < image.width * 0.1; offset++) {
    if (!ink[middle - offset]) return middle - offset;
    if (!ink[middle + offset]) return middle + offset;
  }
  throw new Error("os dois pés se tocam na foto");
}

function litColor({ data }) {
  const channels = [[], [], []];
  for (let base = 0; base < data.length; base += 4) {
    if (data[base + 3] < 255) continue;
    for (let channel = 0; channel < 3; channel++) channels[channel].push(data[base + channel]);
  }
  const hex = channels.map((values) => {
    values.sort((a, b) => a - b);
    return values[Math.floor(values.length * LIT_PERCENTILE)].toString(16).padStart(2, "0");
  });
  return `#${hex.join("").toUpperCase()}`;
}

async function writeWebp(pipeline, name, quality) {
  const info = await pipeline
    .webp({ quality, alphaQuality: 100, effort: 5 })
    .toFile(path.join(PUBLIC_DIR, `${name}.webp`));
  return { src: `/img/${name}.webp`, width: info.width, height: info.height };
}

async function exportWebp(image, region, name) {
  const { data, width, height } = image;
  const cropped = await sharp(data, { raw: { width, height, channels: 4 } })
    .extract(region)
    .png()
    .toBuffer();
  const pipeline = sharp(cropped)
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .resize({ height: PAIR_HEIGHT, withoutEnlargement: true });
  return writeWebp(pipeline, `pares/${name}`, 88);
}

await mkdir(path.join(PUBLIC_DIR, "pares"), { recursive: true });
await mkdir(path.join(PUBLIC_DIR, "chinelo"), { recursive: true });

const entries = await Promise.all(
  PRODUCTS.map(async (product) => {
    const file = originalPath(product);
    const image = await readRgba(file);
    if (product.cut) await cutWhite(image, product.cut);
    const { width, height } = image;
    const gap = gapBetweenFeet(image);
    const pair = product.singleOnly
      ? undefined
      : await exportWebp(image, { left: 0, top: 0, width, height }, `${product.id}-par`);
    const single = await exportWebp(
      image,
      { left: 0, top: 0, width: gap, height },
      `${product.id}-pe`,
    );
    console.log(
      `✓ ${product.id} ${single.width}×${single.height} · cor iluminada ${litColor(image)}`,
    );
    return [product.id, { pair, single }];
  }),
);

const audience = await Promise.all(
  AUDIENCE_PRODUCTS.map(async (product) => {
    const image = await readRgba(originalPath(product));
    if (product.cut) await cutWhite(image, product.cut);
    const { width, height } = image;
    const whole = await exportWebp(image, { left: 0, top: 0, width, height }, product.id);
    console.log(`✓ ${product.id} ${whole.width}×${whole.height}`);
    return [product.audience, whole];
  }),
);

const hero = await Promise.all(
  Object.entries(HERO_VIEWS).map(async ([view, name]) => {
    const image = await writeWebp(sharp(path.join(HERO_DIR, `${name}.png`)), `chinelo/${name}`, 92);
    console.log(`✓ ${name} ${image.width}×${image.height}`);
    return [view, image];
  }),
);

await writeFile(
  IMAGES_DATA,
  `import type { AudienceId, HeroImages, ImageAsset, PairImages } from "./types";

export const PAIR_IMAGES = ${JSON.stringify(Object.fromEntries(entries), null, 2)} as const satisfies Record<string, PairImages>;

export const AUDIENCE_IMAGES: Record<AudienceId, ImageAsset> = ${JSON.stringify(Object.fromEntries(audience), null, 2)};

export const HERO_IMAGES: HeroImages = ${JSON.stringify(Object.fromEntries(hero), null, 2)};
`,
);
