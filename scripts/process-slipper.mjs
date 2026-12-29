import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { HERO_VIEWS } from "./images-manifest.mjs";
import { HERO_DIR, PUBLIC_DIR, SLIPPER_DATA } from "./images.mjs";
import {
  PLAIN_POINT,
  STRAP_CROTCH,
  STRAP_HOLES,
  STRAP_LEFT,
  STRAP_RIGHT,
} from "./slipper-strap.mjs";

const HEIGHT = 1400;
const TEXTURE = { width: 1024, height: 2048 };
const OUT_DIR = path.join(PUBLIC_DIR, "chinelo/3d");
const STRAP_ROWS = { left: [565, 945], right: [525, 930] };
const RIM = 130;
const QUIET_RIM = [32, 58];
const PRINT_FADE = [30, 31];
const HEEL_TEXT_FROM = 1400;
const SIDE_TEXT = { left: 130, right: 400, top: 660, bottom: 940 };
const OUTLINE_STEP = 10;
const PATCH = 10;
const OUTSIDE = -120;

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (value, from, to) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

async function readView(name, width) {
  const { data, info } = await sharp(path.join(HERO_DIR, `${name}.png`))
    .toColourspace("srgb")
    .ensureAlpha()
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .resize({ height: HEIGHT, width, fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

function silhouette({ data, width, height }) {
  return Array.from({ length: height }, (_, y) => {
    let left = -1;
    let right = -1;
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] <= 128) continue;
      if (left < 0) left = x;
      right = x;
    }
    return left < 0 ? null : [left, right];
  });
}

function fillEmptyRows(rows) {
  const first = rows.findIndex(Boolean);
  const last = rows.findLastIndex(Boolean);
  return rows.map((row, y) => row ?? rows[clamp(y, first, last)]);
}

function outlineUnderStrap(top, sole) {
  const rows = top.map((row) => [...row]);
  for (const [side, range] of [STRAP_ROWS.left, STRAP_ROWS.right].entries()) {
    const [from, to] = range;
    const shiftFrom = top[from][side] - sole[from][side];
    const shiftTo = top[to][side] - sole[to][side];
    for (let y = from; y <= to; y++) {
      rows[y][side] = sole[y][side] + lerp(shiftFrom, shiftTo, (y - from) / (to - from));
    }
  }
  return rows;
}

function luminance({ data, width, height }) {
  const out = new Float32Array(width * height);
  for (let i = 0; i < out.length; i++) {
    out[i] = 0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2];
  }
  return out;
}

function boxBlur(source, width, height, radius) {
  let current = source;
  for (let pass = 0; pass < 3; pass++) {
    const horizontal = new Float32Array(current.length);
    for (let y = 0; y < height; y++) {
      let sum = 0;
      const at = (x) => current[y * width + clamp(x, 0, width - 1)];
      for (let x = -radius; x <= radius; x++) sum += at(x);
      for (let x = 0; x < width; x++) {
        horizontal[y * width + x] = sum / (2 * radius + 1);
        sum += at(x + radius + 1) - at(x - radius);
      }
    }
    const vertical = new Float32Array(current.length);
    for (let x = 0; x < width; x++) {
      let sum = 0;
      const at = (y) => horizontal[clamp(y, 0, height - 1) * width + x];
      for (let y = -radius; y <= radius; y++) sum += at(y);
      for (let y = 0; y < height; y++) {
        vertical[y * width + x] = sum / (2 * radius + 1);
        sum += at(y + radius + 1) - at(y - radius);
      }
    }
    current = vertical;
  }
  return current;
}

function maskedBlur(values, mask, width, height, radius) {
  const weighted = boxBlur(
    values.map((value, i) => (mask[i] ? value : 0)),
    width,
    height,
    radius,
  );
  const weight = boxBlur(Float32Array.from(mask), width, height, radius);
  return weighted.map((value, i) => (weight[i] > 1e-4 ? value / weight[i] : 0));
}

function extend(values, mask, width, height) {
  const out = Float32Array.from(values);
  const filled = Uint8Array.from(mask);
  for (const radius of [1, 3, 8, 24, 80, 240, 700]) {
    const spread = maskedBlur(values, mask, width, height, radius);
    const reach = boxBlur(Float32Array.from(mask), width, height, radius);
    for (let i = 0; i < out.length; i++) {
      if (filled[i] || reach[i] < 0.02) continue;
      out[i] = spread[i];
      filled[i] = 1;
    }
  }
  return out;
}

function grow(mask, width, height, radius, threshold = 0.001) {
  const blurred = boxBlur(Float32Array.from(mask), width, height, radius);
  return Uint8Array.from(blurred, (value) => (value > threshold ? 1 : 0));
}

async function drawPrintFade(width, height) {
  const steps = 8;
  const mix = (from, to, t) => from.map((value, axis) => lerp(value, to[axis], t));
  const quads = [STRAP_LEFT, STRAP_RIGHT].flatMap((arm) =>
    arm.slice(1).flatMap((next, i) =>
      Array.from({ length: steps }, (_, step) => {
        const [ax, ay, , bx, by] = mix(arm[i], next, step / steps);
        const [cx, cy, , dx, dy] = mix(arm[i], next, (step + 1) / steps);
        const level = Math.round(255 * smoothstep(i + step / steps, ...PRINT_FADE));
        const color = `rgb(${level},${level},${level})`;
        return `<path d="M${ax} ${ay}L${cx} ${cy}L${dx} ${dy}L${bx} ${by}Z" fill="${color}" stroke="${color}"/>`;
      }),
    ),
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%"/><g stroke-width="6">${quads.join("")}</g></svg>`;
  const drawn = await sharp(Buffer.from(svg)).extractChannel(0).raw().toBuffer();
  return boxBlur(
    Float32Array.from(drawn, (value) => value / 255),
    width,
    height,
    2,
  );
}

async function drawStrap(width, height) {
  const quads = [STRAP_LEFT, STRAP_RIGHT].flatMap((arm) =>
    arm.slice(1).map(([ax, ay, , bx, by], i) => {
      const [pax, pay, , pbx, pby] = arm[i];
      return `<path d="M${pax} ${pay}L${ax} ${ay}L${bx} ${by}L${pbx} ${pby}Z"/>`;
    }),
  );
  const holes = STRAP_HOLES.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%"/><g fill="#fff" stroke="#fff" stroke-width="2">${quads.join("")}${holes.join("")}</g></svg>`;
  const drawn = await sharp(Buffer.from(svg)).extractChannel(0).raw().toBuffer();
  return Uint8Array.from(drawn, (value) => (value > 128 ? 1 : 0));
}

function edgeDistance(index, width, outline) {
  const x = index % width;
  const [left, right] = outline[(index - x) / width];
  return x - left < right - x ? x - left : x - right;
}

function similarPlace(source, target) {
  if (Math.abs(target) >= RIM) return Math.abs(source) >= RIM - 15;
  return source * target > 0 && Math.abs(source - target) <= 5;
}

function hasText(x, y) {
  if (y > HEEL_TEXT_FROM) return true;
  return x > SIDE_TEXT.left && x < SIDE_TEXT.right && y > SIDE_TEXT.top && y < SIDE_TEXT.bottom;
}

function rebuild(values, missing, width, height, outline) {
  const out = Float32Array.from(values);
  const open = Uint8Array.from(missing);
  const blocked = grow(missing, width, height, 3);
  const sources = [];
  for (let y = PATCH; y < height - PATCH; y++) {
    for (let x = PATCH; x < width - PATCH; x++) {
      if (hasText(x, y)) continue;
      const index = y * width + x;
      const corners = [-PATCH, 0, PATCH].flatMap((dy) =>
        [-PATCH, 0, PATCH].map((dx) => index + dy * width + dx),
      );
      if (corners.some((corner) => blocked[corner])) continue;
      sources.push({ index, distance: edgeDistance(index, width, outline) });
    }
  }
  const square = [];
  for (let dy = -PATCH; dy <= PATCH; dy++) {
    for (let dx = -PATCH; dx <= PATCH; dx++) square.push(dy * width + dx);
  }
  let pending = [];
  for (let i = 0; i < open.length; i++) if (open[i]) pending.push(i);
  while (pending.length > 0) {
    let target = pending[0];
    let best = -1;
    for (const i of pending) {
      if (open[i - 1] && open[i + 1] && open[i - width] && open[i + width]) continue;
      let known = 0;
      for (let k = 0; k < square.length; k += 5) known += open[i + square[k]] ? 0 : 1;
      if (known <= best) continue;
      best = known;
      target = i;
    }
    const known = square.filter((offset) => !open[target + offset]);
    const distance = edgeDistance(target, width, outline);
    let source = target;
    let lowest = Infinity;
    for (const candidate of sources) {
      if (!similarPlace(candidate.distance, distance)) continue;
      let cost = 0;
      for (let k = 0; k < known.length && cost < lowest; k++) {
        const delta = out[candidate.index + known[k]] - out[target + known[k]];
        cost += delta * delta;
      }
      if (cost >= lowest) continue;
      lowest = cost;
      source = candidate.index;
    }
    for (const offset of square) {
      if (!open[target + offset]) continue;
      out[target + offset] = out[source + offset];
      open[target + offset] = 0;
    }
    pending = pending.filter((i) => open[i]);
  }
  return out;
}

function normalsFromLight(detail, width, height, strength) {
  const relief = new Float32Array(detail.length);
  for (let y = 1; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      relief[i] = relief[i - width] * 0.86 + detail[i];
    }
  }
  const soft = boxBlur(relief, width, height, 1);
  const out = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const dx =
        soft[y * width + Math.min(width - 1, x + 1)] - soft[y * width + Math.max(0, x - 1)];
      const dy =
        soft[Math.min(height - 1, y + 1) * width + x] - soft[Math.max(0, y - 1) * width + x];
      const nx = -dx * strength;
      const ny = dy * strength;
      const size = Math.hypot(nx, ny, 1);
      out[i * 3] = Math.round((nx / size) * 127.5 + 127.5);
      out[i * 3 + 1] = Math.round((ny / size) * 127.5 + 127.5);
      out[i * 3 + 2] = Math.round((1 / size) * 127.5 + 127.5);
    }
  }
  return out;
}

async function saveTexture(name, data, width, height, quality) {
  const sizes = [
    { folder: OUT_DIR, scale: 1 },
    { folder: path.join(OUT_DIR, "leve"), scale: 0.5 },
  ];
  for (const { folder, scale } of sizes) {
    await mkdir(folder, { recursive: true });
    await sharp(data, { raw: { width, height, channels: 3 } })
      .resize({
        width: TEXTURE.width * scale,
        height: TEXTURE.height * scale,
        fit: "fill",
        kernel: "lanczos3",
      })
      .webp({ quality, effort: 5 })
      .toFile(path.join(folder, `${name}.webp`));
  }
  return `/img/chinelo/3d/${name}.webp`;
}

function tint(detail, color, amount) {
  const out = Buffer.alloc(detail.length * 3);
  for (let i = 0; i < detail.length; i++) {
    for (let c = 0; c < 3; c++) out[i * 3 + c] = clamp(color[c] + detail[i] * amount, 0, 255);
  }
  return out;
}

function medianColor({ data }, mask) {
  return [0, 1, 2].map((c) => {
    const values = [];
    for (let i = 0; i < mask.length; i++) if (mask[i]) values.push(data[i * 4 + c]);
    values.sort((a, b) => a - b);
    return values[values.length >> 1];
  });
}

const toHex = (color) =>
  `#${color.map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();

await mkdir(OUT_DIR, { recursive: true });

const top = await readView(HERO_VIEWS.top, 526);
const { width, height } = top;
const flopped = await readView(HERO_VIEWS.sole, width);
const sole = { ...flopped, data: Buffer.alloc(flopped.data.length) };
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    flopped.data.copy(
      sole.data,
      (y * width + x) * 4,
      (y * width + width - 1 - x) * 4,
      (y * width + width - x) * 4,
    );
  }
}

const topRows = fillEmptyRows(silhouette(top));
const soleRows = fillEmptyRows(silhouette(sole));
const outline = outlineUnderStrap(topRows, soleRows);

const light = luminance(top);
const strap = await drawStrap(width, height);
const inside = new Uint8Array(width * height);
for (let y = 0; y < height; y++) {
  for (let x = Math.ceil(outline[y][0]) + 2; x <= outline[y][1] - 2; x++) inside[y * width + x] = 1;
}
const strapReach = grow(strap, width, height, 3);
const visible = inside.map((value, i) => (value && !strapReach[i] ? 1 : 0));
const missing = inside.map((value, i) => (value && strapReach[i] ? 1 : 0));
const footbedBase = maskedBlur(light, visible, width, height, 9);
const footbedDetail = light.map((value, i) =>
  visible[i] ? value - footbedBase[i] : inside[i] ? 0 : OUTSIDE,
);
const rebuilt = rebuild(footbedDetail, missing, width, height, outline);
const missingReach = boxBlur(Float32Array.from(missing), width, height, 6);
const footbed = extend(
  rebuilt.map((value, i) => {
    if (value <= OUTSIDE / 2) return 0;
    const calm = 1 - smoothstep(Math.abs(edgeDistance(i, width, outline)), ...QUIET_RIM);
    return value * (1 - calm * missingReach[i]);
  }),
  inside,
  width,
  height,
);
const footbedColor = medianColor(top, visible);

const soleLight = luminance(sole);
const soleDetail = new Float32Array(width * height);
const soleTone = new Float32Array(width * height);
for (let y = 0; y < height; y++) {
  const [from, to] = soleRows[y];
  const [left, right] = outline[y];
  for (let x = 0; x < width; x++) {
    const t = clamp((x - left) / Math.max(1, right - left), 0, 1);
    soleTone[y * width + x] = soleLight[y * width + Math.round(lerp(from + 2, to - 2, t))];
  }
}
const soleBase = maskedBlur(soleTone, inside, width, height, 6);
for (let i = 0; i < soleDetail.length; i++)
  soleDetail[i] = inside[i] ? soleTone[i] - soleBase[i] : 0;
const soleColor = footbedColor;
const soleAverage = 0.2126 * soleColor[0] + 0.7152 * soleColor[1] + 0.0722 * soleColor[2];
const solePaint = tint(
  soleTone.map((value) => value - soleAverage),
  soleColor,
  1,
);

const strapSolid = strap.map((value, i) => (value && top.data[i * 4 + 3] >= 250 ? 1 : 0));
const strapCore = Uint8Array.from(
  boxBlur(Float32Array.from(strapSolid), width, height, 1),
  (value) => (value > 0.9 ? 1 : 0),
);
const strapChannels = [0, 1, 2].map((c) =>
  extend(
    Float32Array.from({ length: width * height }, (_, i) => top.data[i * 4 + c]),
    strapCore,
    width,
    height,
  ),
);
const printFade = await drawPrintFade(width, height);
const plainAt = PLAIN_POINT[1] * width + PLAIN_POINT[0];
const plainColor = strapChannels.map((channel) => channel[plainAt]);
const strapPaint = Buffer.alloc(width * height * 3);
for (let i = 0; i < width * height; i++) {
  for (let c = 0; c < 3; c++)
    strapPaint[i * 3 + c] = clamp(lerp(strapChannels[c][i], plainColor[c], printFade[i]), 0, 255);
}
const strapLight = strapChannels[0].map(
  (red, i) => 0.05 * red + 0.45 * strapChannels[1][i] + 0.5 * strapChannels[2][i],
);
const strapBase = boxBlur(strapLight, width, height, 7);
const strapRelief = strapLight.map((value, i) =>
  strapCore[i] ? (value - strapBase[i]) * (1 - printFade[i]) : 0,
);
const strapColor = medianColor(top, strapCore);

const textures = {
  footbed: await saveTexture("palmilha", tint(footbed, footbedColor, 1.15), width, height, 86),
  footbedNormal: await saveTexture(
    "palmilha-relevo",
    normalsFromLight(footbed, width, height, 0.05),
    width,
    height,
    88,
  ),
  sole: await saveTexture("sola", solePaint, width, height, 84),
  soleNormal: await saveTexture(
    "sola-relevo",
    normalsFromLight(soleDetail, width, height, 0.03),
    width,
    height,
    86,
  ),
  strap: await saveTexture("tira", strapPaint, width, height, 90),
  strapNormal: await saveTexture(
    "tira-relevo",
    normalsFromLight(strapRelief, width, height, 0.05),
    width,
    height,
    90,
  ),
};

const SMOOTH_FROM = 8;
const smoothArm = (arm) =>
  arm.map((station, i) => {
    if (i < SMOOTH_FROM || i === arm.length - 1) return station;
    return station.map((value, axis) => (arm[i - 1][axis] + 2 * value + arm[i + 1][axis]) / 4);
  });
const strapArm = (arm) =>
  smoothArm(smoothArm(arm)).map((station) => station.map((value) => Math.round(value * 10) / 10));

const outlineRows = [];
for (let y = 0; y < height; y += OUTLINE_STEP) outlineRows.push(y);
outlineRows.push(height - 1);

await writeFile(
  SLIPPER_DATA,
  `import type { SlipperScan } from "./types";

export const SLIPPER_SCAN: SlipperScan = ${JSON.stringify({
    width,
    height,
    outline: outlineRows.map((y) => [y, ...outline[y].map((x) => Math.round(x * 10) / 10)]),
    strap: {
      left: strapArm(STRAP_LEFT),
      right: strapArm(STRAP_RIGHT),
      crotch: STRAP_CROTCH,
      plain: PLAIN_POINT,
    },
    holes: STRAP_HOLES,
    textures,
    colors: {
      footbed: toHex(footbedColor),
      sole: toHex(soleColor),
      strap: toHex(strapColor),
    },
  })};
`,
);
