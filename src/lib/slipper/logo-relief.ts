import {
  BufferGeometry,
  ExtrudeGeometry,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
  type Shape,
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BRAND_LOGO } from "@/data/brand-logo";
import { toWorld, UNIT } from "./space";

const ART = { left: 80, top: 1390, width: 3940, height: 860 } as const;
export const LOGO_SPOT = {
  x: 174.2,
  y: 443.5,
  angle: 2.341,
  width: 205.5,
  height: 40.8,
  skew: 0.034,
  curve: -0.0005,
} as const;
const SWELL = 34;
const BEVEL = 26;
const DEPTH = 8;
const SUNK = 6;
const CREASE = 0.6;
const RAW = (LOGO_SPOT.width / ART.width) * UNIT;
const SLOPE_STEP = 0.01;
const COLUMNS = 24;
const ROWS = 6;
const ABOVE = 2;

function shapes(): Shape[] {
  const markup = BRAND_LOGO.paths.map((path) => `<path d="${path}"/>`).join("");
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`,
  );
  return paths.flatMap((path) => SVGLoader.createShapes(path));
}

function toScan(u: number, v: number): [number, number] {
  const { x, y, angle, width, height, skew, curve } = LOGO_SPOT;
  const along = u * width;
  const across = (v - skew * u) * height + curve * along * along;
  return [
    x + along * Math.cos(angle) - across * Math.sin(angle),
    y + along * Math.sin(angle) + across * Math.cos(angle),
  ];
}

function surfaceUnder(strap: BufferGeometry): (u: number, v: number) => number {
  const target = new Mesh(strap, new MeshBasicMaterial());
  const ray = new Raycaster();
  const down = new Vector3(0, 0, -1);
  const heights: number[] = [];
  for (let row = 0; row <= ROWS; row++) {
    for (let column = 0; column <= COLUMNS; column++) {
      const [x, y] = toWorld(...toScan(column / COLUMNS - 0.5, row / ROWS - 0.5), 0);
      ray.set(new Vector3(x, y, ABOVE), down);
      const hit = ray.intersectObject(target)[0];
      heights.push(hit ? hit.point.z : (heights[heights.length - 1] ?? 0));
    }
  }
  target.material.dispose();
  const at = (column: number, row: number) => heights[row * (COLUMNS + 1) + column];
  return (u, v) => {
    const column = Math.min(COLUMNS - 0.001, Math.max(0, (u + 0.5) * COLUMNS));
    const row = Math.min(ROWS - 0.001, Math.max(0, (v + 0.5) * ROWS));
    const [c, r] = [Math.floor(column), Math.floor(row)];
    const [s, t] = [column - c, row - r];
    const upper = at(c, r) * (1 - s) + at(c + 1, r) * s;
    const lower = at(c, r + 1) * (1 - s) + at(c + 1, r + 1) * s;
    return upper * (1 - t) + lower * t;
  };
}

export function buildLogoRelief(strap: BufferGeometry): BufferGeometry {
  const letters = shapes().map(
    (shape) =>
      new ExtrudeGeometry(shape, {
        depth: DEPTH,
        curveSegments: 3,
        bevelEnabled: true,
        bevelThickness: BEVEL,
        bevelSize: SWELL,
        bevelOffset: 0,
        bevelSegments: 2,
      }),
  );
  const merged = mergeGeometries(letters);
  for (const letter of letters) letter.dispose();
  const letterMesh = toCreasedNormals(merged, CREASE);
  if (letterMesh !== merged) merged.dispose();
  const heightAt = surfaceUnder(strap);
  const positions = letterMesh.getAttribute("position");
  const normals = letterMesh.getAttribute("normal");
  const { angle, width, height } = LOGO_SPOT;
  const along = new Vector3(Math.cos(angle), -Math.sin(angle), 0);
  const upward = new Vector3(Math.sin(angle), Math.cos(angle), 0);
  const outward = new Vector3();
  const normal = new Vector3();

  for (let first = 0; first < positions.count; first += 3) {
    const corners = [first, first + 1, first + 2];
    const flat = corners.every((i) => positions.getZ(i) > DEPTH + BEVEL - 0.01);
    for (const i of corners) {
      const u = (positions.getX(i) - ART.left) / ART.width - 0.5;
      const v = (ART.top - positions.getY(i)) / ART.height - 0.5;
      const surface = heightAt(u, v);
      const slopeAlong =
        (heightAt(u + SLOPE_STEP, v) - heightAt(u - SLOPE_STEP, v)) /
        (2 * SLOPE_STEP * width * UNIT);
      const slopeUp =
        (heightAt(u, v - SLOPE_STEP) - heightAt(u, v + SLOPE_STEP)) /
        (2 * SLOPE_STEP * height * UNIT);
      outward
        .set(0, 0, 1)
        .addScaledVector(along, -slopeAlong)
        .addScaledVector(upward, -slopeUp)
        .normalize();
      normal
        .copy(outward)
        .multiplyScalar(flat ? 1 : normals.getZ(i))
        .addScaledVector(along, flat ? 0 : normals.getX(i))
        .addScaledVector(upward, flat ? 0 : normals.getY(i))
        .normalize();
      const [x, y] = toWorld(...toScan(u, v), 0);
      const lift = (positions.getZ(i) + BEVEL - SUNK) * RAW;
      positions.setXYZ(i, x, y, surface + lift);
      normals.setXYZ(i, normal.x, normal.y, normal.z);
    }
  }
  return letterMesh;
}
