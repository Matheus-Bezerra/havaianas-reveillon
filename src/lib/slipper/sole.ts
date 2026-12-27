import { CatmullRomCurve3, Vector3, type BufferGeometry } from "three";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import { MeshBuilder } from "./mesh-builder";
import { soleDepth, toUv, toWorld } from "./space";

type EdgePoint = { x: number; y: number; nx: number; ny: number };
type ProfilePoint = readonly [offset: number, drop: number, fromBottom: number];

const INSET = 24;
const ROWS = 72;
const COLUMNS = 26;
const EDGE_SAMPLES = 360;
const DISH = 7;
const HOLE_SHADE = 0.5;
const HOLE_REACH = 24;

const TOP_EDGE: readonly ProfilePoint[] = [
  [-INSET, 0, 0],
  [-15, 0, 0],
  [-9, 0.8, 0],
  [-5, 2.6, 0],
];

const WALL: readonly ProfilePoint[] = [
  [-5, 2.6, 0],
  [-2, 5.6, 0],
  [0, 10, 0],
  [1.2, 18, 0],
  [1.6, 0, 24],
  [1.6, 0, 14],
  [0.4, 0, 9],
  [-1.6, 0, 4],
  [-6, 0, 0.8],
];

const UPPER_STRIPE: readonly ProfilePoint[] = [
  [2.2, 0, 23],
  [2.2, 0, 19],
];

const LOWER_STRIPE: readonly ProfilePoint[] = [
  [2.2, 0, 19],
  [2.2, 0, 16],
];

const BOTTOM_EDGE: readonly ProfilePoint[] = [
  [-6, 0, 0.8],
  [-12, 0, 0],
  [-INSET, 0, 0],
];

function edgeLoop(): EdgePoint[] {
  const { outline } = SLIPPER_SCAN;
  const inner = outline.slice(1, -1);
  const first = outline[0];
  const last = outline[outline.length - 1];
  const points = [
    [(first[1] + first[2]) / 2, first[0]],
    ...inner.map(([y, , right]) => [right, y]),
    [(last[1] + last[2]) / 2, last[0]],
    ...inner.map(([y, left]) => [left, y]).reverse(),
  ].map(([x, y]) => new Vector3(x, y, 0));
  const even = new CatmullRomCurve3(points, true, "centripetal").getSpacedPoints(EDGE_SAMPLES);
  even.pop();
  let smooth = even;
  for (let pass = 0; pass < 4; pass++) {
    smooth = smooth.map((point, i) => {
      const before = smooth[(i + smooth.length - 1) % smooth.length];
      const after = smooth[(i + 1) % smooth.length];
      return new Vector3()
        .addVectors(before, after)
        .multiplyScalar(0.25)
        .addScaledVector(point, 0.5);
    });
  }
  return smooth.map((point, i) => {
    const before = smooth[(i + smooth.length - 2) % smooth.length];
    const after = smooth[(i + 2) % smooth.length];
    const tx = after.x - before.x;
    const ty = after.y - before.y;
    const size = Math.hypot(tx, ty);
    const nx = ty / size;
    const ny = -tx / size;
    return { x: point.x - nx * INSET, y: point.y - ny * INSET, nx, ny };
  });
}

function crossing(edge: readonly EdgePoint[], y: number): EdgePoint {
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1];
    const b = edge[i];
    if ((a.y - y) * (b.y - y) > 0) continue;
    const t = a.y === b.y ? 0 : (y - a.y) / (b.y - a.y);
    const mix = (from: number, to: number) => from + (to - from) * t;
    return { x: mix(a.x, b.x), y, nx: mix(a.nx, b.nx), ny: mix(a.ny, b.ny) };
  }
  return edge[0].y < y === edge[0].y < edge[edge.length - 1].y ? edge[edge.length - 1] : edge[0];
}

function splitRows(loop: readonly EdgePoint[]): { left: EdgePoint[]; right: EdgePoint[] } {
  const indexOf = (compare: (a: number, b: number) => boolean) =>
    loop.reduce((best, point, i) => (compare(point.y, loop[best].y) ? i : best), 0);
  const toe = indexOf((a, b) => a < b);
  const heel = indexOf((a, b) => a > b);
  const walk = (from: number, to: number) => {
    const path = [loop[from]];
    for (let i = from; i !== to;) {
      i = (i + 1) % loop.length;
      path.push(loop[i]);
    }
    return path;
  };
  const rightSide = walk(toe, heel);
  const leftSide = walk(heel, toe).reverse();
  const rows = Array.from({ length: ROWS + 1 }, (_, row) => {
    const t = (1 - Math.cos((Math.PI * row) / ROWS)) / 2;
    return loop[toe].y + (loop[heel].y - loop[toe].y) * t;
  });
  const sample = (side: readonly EdgePoint[]) =>
    rows.map((y, row) => {
      if (row === 0) return loop[toe];
      if (row === ROWS) return loop[heel];
      return crossing(side, y);
    });
  return { left: sample(leftSide), right: sample(rightSide) };
}

function holeShade(x: number, y: number): number {
  return SLIPPER_SCAN.holes.reduce((shade, [holeX, holeY, radius]) => {
    const distance = Math.max(0, Math.hypot(x - holeX, y - holeY) - radius);
    return shade * (1 - HOLE_SHADE * Math.exp(-((distance / HOLE_REACH) ** 2)));
  }, 1);
}

function fillFace(
  builder: MeshBuilder,
  rows: { left: EdgePoint[]; right: EdgePoint[] },
  facing: 1 | -1,
): void {
  const start = builder.count;
  const stride = COLUMNS + 1;
  for (let row = 0; row <= ROWS; row++) {
    const left = rows.left[row];
    const right = rows.right[row];
    const span = right.x - left.x;
    for (let column = 0; column <= COLUMNS; column++) {
      const s = (1 - Math.cos((Math.PI * column) / COLUMNS)) / 2;
      const x = left.x + span * s;
      const y = left.y + (right.y - left.y) * s;
      const ends = Math.sin((Math.PI * row) / ROWS) ** 2;
      const bowl = Math.sin(Math.PI * s) ** 2 * ends;
      const z = facing > 0 ? -DISH * bowl : -soleDepth(y);
      const slope =
        facing > 0 && span > 1 ? ((DISH * Math.PI) / span) * Math.sin(2 * Math.PI * s) * ends : 0;
      const size = Math.hypot(slope, 1);
      builder.vertex(
        toWorld(x, y, z),
        toUv(x, y),
        [slope / size, 0, facing / size],
        facing > 0 ? holeShade(x, y) : 1,
      );
    }
  }
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const a = start + row * stride + column;
      if (facing > 0) builder.quad(a, a + stride, a + stride + 1, a + 1);
      else builder.quad(a, a + 1, a + stride + 1, a + stride);
    }
  }
}

function wrapEdge(
  builder: MeshBuilder,
  loop: readonly EdgePoint[],
  profile: readonly ProfilePoint[],
): void {
  const start = builder.count;
  const drops = (y: number) =>
    profile.map(([, drop, fromBottom]) =>
      fromBottom > 0 || drop === 0 ? soleDepth(y) - fromBottom : drop,
    );
  const isTop = profile === TOP_EDGE;
  for (const point of loop) {
    const depth = isTop ? profile.map(([, drop]) => drop) : drops(point.y);
    profile.forEach(([offset], i) => {
      const before = Math.max(0, i - 1);
      const after = Math.min(profile.length - 1, i + 1);
      const outward = depth[after] - depth[before];
      const upward = profile[after][0] - profile[before][0];
      const size = Math.hypot(outward, upward) || 1;
      const x = point.x + point.nx * (INSET + offset);
      const y = point.y + point.ny * (INSET + offset);
      builder.vertex(toWorld(x, y, -depth[i]), toUv(x, y), [
        (point.nx * outward) / size,
        (-point.ny * outward) / size,
        upward / size,
      ]);
    });
  }
  const stride = profile.length;
  for (let i = 0; i < loop.length; i++) {
    const current = start + i * stride;
    const next = start + ((i + 1) % loop.length) * stride;
    for (let k = 0; k < stride - 1; k++)
      builder.quad(current + k, current + k + 1, next + k + 1, next + k);
  }
}

export type SoleGeometries = {
  footbed: BufferGeometry;
  wall: BufferGeometry;
  sole: BufferGeometry;
  upperStripe: BufferGeometry;
  lowerStripe: BufferGeometry;
};

export function buildSole(): SoleGeometries {
  const rows = splitRows(edgeLoop());
  const loop = [...rows.left, ...rows.right.slice(1, -1).reverse()];
  const footbed = new MeshBuilder();
  fillFace(footbed, rows, 1);
  wrapEdge(footbed, loop, TOP_EDGE);
  const wall = new MeshBuilder();
  wrapEdge(wall, loop, WALL);
  const sole = new MeshBuilder();
  fillFace(sole, rows, -1);
  wrapEdge(sole, loop, BOTTOM_EDGE);
  const upperStripe = new MeshBuilder();
  wrapEdge(upperStripe, loop, UPPER_STRIPE);
  const lowerStripe = new MeshBuilder();
  wrapEdge(lowerStripe, loop, LOWER_STRIPE);
  return {
    footbed: footbed.build(),
    wall: wall.build(),
    sole: sole.build(),
    upperStripe: upperStripe.build(),
    lowerStripe: lowerStripe.build(),
  };
}
