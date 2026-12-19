import * as T from "three";
import { paint, scene } from "./art";

// Contact shadows are batched once after the furniture and crockery are in
// place. A single soft quad under a piece keeps the floor grain visible.
const planes: number[][] = [];
export function contact(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  opacity = 0.63,
  yaw = 0,
) {
  planes.push([x, y, z, w, d, opacity, yaw]);
}
export function mountShadows() {
  if (!planes.length) return;
  const map = paint(96, 96, (c) => {
    const falloff = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    falloff.addColorStop(0, "#ffffff");
    falloff.addColorStop(0.24, "#ffffffce");
    falloff.addColorStop(0.53, "#ffffff5b");
    falloff.addColorStop(0.88, "#ffffff0b");
    falloff.addColorStop(1, "#ffffff00");
    c.fillStyle = falloff;
    c.fillRect(0, 0, 96, 96);
  });
  const pos: number[] = [];
  const tints: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (const [x, y, z, w, d, a, yaw] of planes) {
    const id = pos.length / 3;
    const u = Math.sin(yaw);
    const v = Math.cos(yaw);
    for (let i = 0; i < 4; i++) {
      const dx = ((i % 2) - 0.5) * w;
      const dz = (0.5 - Math.floor(i / 2)) * d;
      pos.push(x + v * dx + u * dz, y, z - u * dx + v * dz);
      tints.push(0, 0.001, 0.001, a);
      uv.push(i % 2, Math.floor(i / 2));
    }
    index.push(id, id + 1, id + 2, id + 2, id + 1, id + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(tints, 4));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  scene.add(
    new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        map,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
      }),
    ),
  );
  planes.length = 0;
}
