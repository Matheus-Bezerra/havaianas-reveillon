import { CatmullRomCurve3, MathUtils, Vector3, type BufferGeometry } from "three";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import type { StrapStation } from "@/data/types";
import { MeshBuilder } from "./mesh-builder";
import { toUv, toWorld, UNIT } from "./space";

const STEPS = 5;
const PRINT_ENDS_AT = 13;
const SECTION = 14;
const PLAIN_UV = toUv(...SLIPPER_SCAN.strap.plain);
const { smoothstep, lerp } = MathUtils;

type Side = 1 | -1;

function sweepArm(builder: MeshBuilder, stations: readonly StrapStation[], side: Side): void {
  const toVector = (x: number, y: number, z: number) => new Vector3(...toWorld(x, y, z));
  const front = new CatmullRomCurve3(stations.map(([x, y, z]) => toVector(x, y, z)));
  const backPoints = stations.map(([, , , x, y, z]) => toVector(x, y, z));
  const { crotch } = SLIPPER_SCAN.strap;
  const joinedBack = new CatmullRomCurve3(backPoints.slice(0, crotch + 1));
  const freeBack = new CatmullRomCurve3(backPoints.slice(crotch));
  const last = stations.length - 1;
  const rings = last * STEPS;
  const start = builder.count;
  const stride = (SECTION + 1) * 2;
  const sideways = new Vector3(1, 0, 0);

  const seam = PRINT_ENDS_AT * STEPS;
  const slices = [
    ...Array.from({ length: seam + 1 }, (_, ring) => ({ ring, printed: true })),
    ...Array.from({ length: rings - seam + 1 }, (_, i) => ({ ring: seam + i, printed: false })),
  ];

  for (const { ring, printed } of slices) {
    const t = ring / rings;
    const station = t * last;
    const a = front.getPoint(t);
    const back = station <= crotch ? joinedBack : freeBack;
    const backT = station <= crotch ? station / crotch : (station - crotch) / (last - crotch);
    const b = back.getPoint(backT);
    const across = b.clone().sub(a);
    const middle = a.clone().add(b).multiplyScalar(0.5);
    const flow = front.getTangent(t).add(back.getTangent(backT));
    const normal = flow.clone().cross(across).multiplyScalar(side).normalize();
    const centerNormal = sideways.clone().cross(back.getTangent(backT)).negate().normalize();
    const joined = 1 - smoothstep(station, crotch, crotch + 1);
    const index = Math.min(last - 1, Math.floor(station));
    const thickness = lerp(stations[index][6], stations[index + 1][6], station - index) * UNIT;

    for (const face of [1, -1]) {
      for (let k = 0; k <= SECTION; k++) {
        const angle = (Math.PI * k) / SECTION;
        const s = -Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** 0.72;
        const towardCenter = Math.max(0, s) * joined;
        const rounded = Math.max(0, Math.sin(angle)) ** 0.62;
        const lift = (thickness / 2) * lerp(rounded, 1, s > 0 ? joined * smoothstep(s, 0, 0.6) : 0);
        const direction = normal.clone().lerp(centerNormal, towardCenter).normalize();
        const point = middle
          .clone()
          .addScaledVector(across, s / 2)
          .addScaledVector(direction, lift * face);
        const flat = a.clone().lerp(b, (s + 1) / 2);
        const uv: [number, number] =
          face > 0 && printed
            ? [
                flat.x / (SLIPPER_SCAN.width * UNIT) + 0.5,
                flat.y / (SLIPPER_SCAN.height * UNIT) + 0.5,
              ]
            : PLAIN_UV;
        builder.vertex([point.x, point.y, point.z], uv);
      }
    }
  }

  for (let slice = 0; slice < slices.length - 1; slice++) {
    if (slice === seam) continue;
    if (slice >= crotch * STEPS) {
      const above = start + slice * stride + SECTION;
      const below = above + SECTION + 1;
      if (side > 0) builder.quad(above, above + stride, below + stride, below);
      else builder.quad(above, below, below + stride, above + stride);
    }
    for (const face of [0, 1]) {
      for (let k = 0; k < SECTION; k++) {
        const current = start + slice * stride + face * (SECTION + 1) + k;
        const next = current + stride;
        if ((face === 0) === side > 0) builder.quad(current, next, next + 1, current + 1);
        else builder.quad(current, current + 1, next + 1, next);
      }
    }
  }
}

export function buildStrap(): BufferGeometry {
  const builder = new MeshBuilder();
  sweepArm(builder, SLIPPER_SCAN.strap.left, 1);
  sweepArm(builder, SLIPPER_SCAN.strap.right, -1);
  builder.weldNormals();
  return builder.build();
}
