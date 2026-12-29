import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { HERO_VIEWS } from "./images-manifest.mjs";
import { HERO_DIR, PUBLIC_DIR } from "./images.mjs";
import { STRAP_HOLES } from "./slipper-strap.mjs";

const SIZE = { width: 526, height: 1400 };
const SOURCE = path.join(PUBLIC_DIR, "pares/brasil-logo-branco-pe.webp");
const SOLE_COLOR = "#D9DAD3";
const DOT = { x: 26, y: 18, rx: 7, ry: 4 };

const dots = Array.from({ length: Math.ceil(SIZE.height / DOT.y) }, (_, row) =>
  Array.from({ length: Math.ceil(SIZE.width / DOT.x) + 1 }, (_, column) => {
    const x = column * DOT.x + (row % 2) * (DOT.x / 2);
    const y = row * DOT.y;
    return `<ellipse cx="${x}" cy="${y + 1.5}" rx="${DOT.rx}" ry="${DOT.ry}" fill="#fff" opacity="0.7"/><ellipse cx="${x}" cy="${y}" rx="${DOT.rx}" ry="${DOT.ry}" fill="#C6C8C0"/>`;
  }).join(""),
).join("");

const PLUG = { rim: 27, cap: 19 };

const plugs = STRAP_HOLES.map(([x, y]) => {
  const cx = SIZE.width - x;
  return `<circle cx="${cx}" cy="${y}" r="${PLUG.rim}" fill="#8F938A"/><circle cx="${cx}" cy="${y + 3}" r="${PLUG.cap}" fill="#F4F5F0"/><circle cx="${cx}" cy="${y}" r="${PLUG.cap - 3}" fill="#C9CCC3"/>`;
}).join("");

await mkdir(HERO_DIR, { recursive: true });

const top = await sharp(SOURCE)
  .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
  .resize({ ...SIZE, fit: "fill", kernel: "lanczos3" })
  .png()
  .toBuffer();
await sharp(top).toFile(path.join(HERO_DIR, `${HERO_VIEWS.top}.png`));

const shape = await sharp(top).flop().ensureAlpha().extractChannel(3).raw().toBuffer();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE.width}" height="${SIZE.height}"><rect width="100%" height="100%" fill="${SOLE_COLOR}"/>${dots}${plugs}</svg>`;
const paint = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
await sharp(paint, { raw: { ...SIZE, channels: 3 } })
  .joinChannel(shape, { raw: { ...SIZE, channels: 1 } })
  .png()
  .toFile(path.join(HERO_DIR, `${HERO_VIEWS.sole}.png`));

console.log("✓ vistas de cima e da sola");
