import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ROW_SOLES } from "./images-manifest.mjs";
import { PUBLIC_DIR } from "./images.mjs";
import { STRAP_HOLES } from "./slipper-strap.mjs";

const VIEW = { width: 526, height: 1400 };
const HEIGHT = 900;
const CLEAN_OUTLINE = "brasil-logo-branco";
const DOT = { x: 26, y: 18, rx: 7, ry: 4 };
const PLUG = { rim: 27, cap: 19 };
const OUTPUT = path.join(PUBLIC_DIR, "chinelo/solas");

const cells = Array.from({ length: Math.ceil(VIEW.height / DOT.y) }, (_, row) =>
  Array.from({ length: Math.ceil(VIEW.width / DOT.x) + 1 }, (_, column) => ({
    x: column * DOT.x + (row % 2) * (DOT.x / 2),
    y: row * DOT.y,
  })),
).flat();

const dots = cells
  .map(
    ({ x, y }) =>
      `<ellipse cx="${x}" cy="${y + 1.5}" rx="${DOT.rx}" ry="${DOT.ry}" fill="#fff" opacity="0.28"/><ellipse cx="${x}" cy="${y}" rx="${DOT.rx}" ry="${DOT.ry}" fill="#000" opacity="0.13"/>`,
  )
  .join("");

const plugs = STRAP_HOLES.map(([x, y]) => {
  const cx = VIEW.width - x;
  return `<circle cx="${cx}" cy="${y}" r="${PLUG.rim}" fill="#000" opacity="0.36"/><circle cx="${cx}" cy="${y + 3}" r="${PLUG.cap}" fill="#fff" opacity="0.6"/><circle cx="${cx}" cy="${y}" r="${PLUG.cap - 3}" fill="#000" opacity="0.16"/>`;
}).join("");

await mkdir(OUTPUT, { recursive: true });

const { data: outline, info } = await sharp(path.join(PUBLIC_DIR, `pares/${CLEAN_OUTLINE}-pe.webp`))
  .resize({ height: HEIGHT })
  .flop()
  .png()
  .toBuffer({ resolveWithObject: true });
const size = { width: info.width, height: info.height };
const shape = await sharp(outline).ensureAlpha().extractChannel(3).raw().toBuffer();

for (const [id, color] of Object.entries(ROW_SOLES)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}" viewBox="0 0 ${VIEW.width} ${VIEW.height}" preserveAspectRatio="none"><rect width="100%" height="100%" fill="${color}"/>${dots}${plugs}</svg>`;
  const paint = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
  await sharp(paint, { raw: { ...size, channels: 3 } })
    .joinChannel(shape, { raw: { ...size, channels: 1 } })
    .webp({ quality: 82, alphaQuality: 100, effort: 5 })
    .toFile(path.join(OUTPUT, `${id}.webp`));
  console.log(`✓ sola ${id} ${size.width}×${size.height}`);
}
