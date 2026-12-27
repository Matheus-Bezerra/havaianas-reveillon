import { BufferAttribute, BufferGeometry } from "three";

type Triple = readonly [number, number, number];
type Pair = readonly [number, number];

export class MeshBuilder {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly uvs: number[] = [];
  private readonly colors: number[] = [];
  private readonly indices: number[] = [];

  get count(): number {
    return this.positions.length / 3;
  }

  vertex(position: Triple, uv: Pair, normal: Triple = [0, 0, 1], shade = 1): number {
    this.positions.push(...position);
    this.normals.push(...normal);
    this.uvs.push(...uv);
    this.colors.push(shade, shade, shade);
    return this.count - 1;
  }

  quad(a: number, b: number, c: number, d: number): void {
    this.indices.push(a, b, c, a, c, d);
  }

  weldNormals(): void {
    const sums = new Map<string, [number, number, number]>();
    const keyOf = (index: number) =>
      [0, 1, 2].map((axis) => Math.round(this.positions[index * 3 + axis] * 1e4)).join();
    for (let i = 0; i < this.indices.length; i += 3) {
      const corners = this.indices.slice(i, i + 3);
      const [a, b, c] = corners.map((index) => this.positions.slice(index * 3, index * 3 + 3));
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const face = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      for (const index of corners) {
        const key = keyOf(index);
        const sum = sums.get(key) ?? [0, 0, 0];
        sums.set(key, [sum[0] + face[0], sum[1] + face[1], sum[2] + face[2]]);
      }
    }
    for (let index = 0; index < this.count; index++) {
      const [x, y, z] = sums.get(keyOf(index)) ?? [0, 0, 1];
      const size = Math.hypot(x, y, z) || 1;
      this.normals.splice(index * 3, 3, x / size, y / size, z / size);
    }
  }

  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.positions), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array(this.normals), 3));
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array(this.uvs), 2));
    geometry.setAttribute("color", new BufferAttribute(new Float32Array(this.colors), 3));
    geometry.setIndex(this.indices);
    return geometry;
  }
}
