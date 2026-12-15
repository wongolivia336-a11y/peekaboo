import type { MeshSimple, Texture } from "pixi.js";
import { WIDTH, HEIGHT } from "./timeline";

export type Falloff = (x: number, y: number) => number;
export type Field = { mask: Falloff; dx: number; dy: number };

// Elliptical influence with a flat core and a smooth fixed boundary.
// Vertices are always calculated from the same rest coordinates.
export function oval(cx: number, cy: number, rx: number, ry: number, core = .1): Falloff {
  return (x, y) => {
    const r = Math.hypot((x - cx) / rx, (y - cy) / ry);
    const a = Math.max(0, Math.min(1, (1 - r) / (1 - core)));
    return a * a * (3 - 2 * a);
  };
}

export function plane(texture: Texture, fields: Field[]) {
  const nx = 112, ny = 84;
  const base: number[] = [], uv: number[] = [], triangles: number[] = [];
  const weights = fields.map(() => [] as number[]);
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, v = j / ny, x = WIDTH * u, y = HEIGHT * v;
      uv.push(u, v);
      base.push(x, y);
      // Pin the entire perimeter, including the edges of the near bough.
      const edge = Math.min(1,i/4,j/4,(nx-i)/4,(ny-j)/4);
      fields.forEach((f, k) => weights[k]!.push(f.mask(x, y)*edge));
      if (i < nx && j < ny) {
        const a = j * (nx + 1) + i, b = a + nx + 1;
        triangles.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const mesh: MeshSimple = new window.PIXI.MeshSimple({
    texture, vertices: new Float32Array(base), uvs: new Float32Array(uv),
    indices: new Uint32Array(triangles),
  });
  const deform = (signals: number[]) => {
    const positions = mesh.vertices;
    for (let p = 0; p < base.length; p += 2) {
      let x = base[p]!, y = base[p + 1]!;
      for (let k = 0; k < fields.length; k++) {
        const d = weights[k]![p >> 1]! * signals[k]!;
        x += fields[k]!.dx * d;
        y += fields[k]!.dy * d;
      }
      positions[p] = x;
      positions[p + 1] = y;
    }
  };
  return { mesh, deform };
}

export function field(mask: Falloff, dx: number, dy: number): Field {
  return { mask, dx, dy };
}
