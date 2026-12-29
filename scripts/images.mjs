import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PRODUCTS_DIR = path.join(ROOT, "assets/products");
export const HERO_DIR = path.join(ROOT, "assets/originais");
export const PUBLIC_DIR = path.join(ROOT, "public/img");
export const CREDITS = path.join(ROOT, "public/img/CREDITS.md");
export const IMAGES_DATA = path.join(ROOT, "src/data/images.ts");
export const SLIPPER_DATA = path.join(ROOT, "src/data/slipper-scan.ts");

export function originalPath(product) {
  return path.join(PRODUCTS_DIR, `${product.id}${product.extension ?? path.extname(product.url)}`);
}
