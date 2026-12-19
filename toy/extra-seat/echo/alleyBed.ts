import * as T from "three";
import { half, paint } from "./art";
import { bevel, cord } from "./reunionCraft";
import { cushionForm } from "./reunionTextiles";

function ticking() {
  return paint(384, 512, (c, w, h) => {
    c.fillStyle = "#e7e3d8";
    c.fillRect(0, 0, w, h);
    for (let i = -1; i < 13; i++) {
      c.fillStyle = i % 2 ? "#8e8a862a" : "#e3e6f12a";
      c.fillRect(32 * i, 0, 16, h);
    }
    for (const y of [32, 421]) {
      c.fillStyle = "#565d64";
      c.fillRect(0, y, w, 8);
      c.fillStyle = "#9cb2b2";
      c.fillRect(0, y + 12, w, 3);
      c.fillRect(0, y + 18, w, 2);
    }
    for (let j = 1; j < h; j += 4) {
      c.fillStyle = "#21192316";
      c.fillRect(0, j, w, 0.85);
    }
    for (const x of [6, 374]) {
      c.fillStyle = "#3128263e";
      c.fillRect(x - 1, 0, 4, h);
      c.fillStyle = "#fff8db";
      for (let i = 0; i < h; i += 6) c.fillRect(x, i, 1, 3);
    }
  });
}

// Preserve the shared room's phone, charger and mattress dimensions.
// The fabric follows the mattress edges and flattens under the phone.
function foldedQuilt(m: T.MeshStandardMaterial) {
  const nx = 52;
  const ny = 68;
  const g = new T.PlaneGeometry(1, 1, nx, ny);
  const p = g.getAttribute("position");
  for (let j = 0; j <= ny; j++) {
    const v = j / ny;
    const over = Math.max(0, (v - 0.846) / 0.154);
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      const side = Math.max(0, (0.182 - u) / 0.182);
      const along =
        Math.sin(34 * u + 6 * v) + 0.47 * Math.sin(57 * u - 4.6 * v);
      const across =
        Math.sin(v * 31.3 + u * 9.7) + 0.39 * Math.cos(78 * v + u * 15);
      const x =
        0.944 +
        Math.max(0, u - 0.182) * 1.485 -
        0.057 * Math.sin(half * Math.min(1, side * 3.34)) +
        0.014 * across * side;
      const z =
        -0.853 +
        Math.min(v, 0.846) * 2.349 +
        0.09 * Math.sin(half * Math.min(1, over * 2.7)) +
        0.019 * along * over +
        0.053 * Math.sin(9 * u) * (1 - v) ** 4;
      const near =
        Math.min(1, Math.max(0, (0.206 - Math.abs(z)) / 0.108)) *
        Math.min(1, Math.max(0, (x - 1.077) / 0.121));
      const ridge =
        0.033 * Math.sin(13.2 * u + v * 2.3) * Math.sin(v * 6 + 0.487);
      const folds =
        0.012 * along +
        0.009 * across +
        ridge +
        0.019 * Math.sin(19 * v + 7 * u);
      const drop = Math.hypot(0.347 * side, 0.294 * over);
      const y =
        (0.796 + folds) * (1 - near) +
        (0.79 + 0.001 * Math.cos(x * 14)) * near -
        drop;
      p.setXYZ(j * (nx + 1) + i, x, y, z);
    }
  }
  g.computeVertexNormals();
  m.color.setHex(0x698996);
  m.emissive.setHex(0x06101a);
  m.normalScale.setScalar(0.13);
  m.roughness = 0.972;
  m.map = ticking();
  return g;
}

// The shared apartment also appears in other stories. These local mesh
// changes are confined to the copy built for the return to room 203.
export function dressBed(mesh: T.Mesh) {
  const g = mesh.geometry;
  const m = mesh.material;
  const { x, y, z } = mesh.position;
  if (!(m instanceof T.MeshStandardMaterial)) return;
  if (
    g instanceof T.PlaneGeometry &&
    m.side === T.DoubleSide &&
    y === 0 &&
    g.parameters.heightSegments >= 64
  ) {
    g.computeBoundingBox();
    const b = g.boundingBox;
    if (b && b.min.x > 0.7 && b.max.x < 2.5 && b.min.z < -0.74 && b.max.z > 1) {
      mesh.geometry = foldedQuilt(m);
      mesh.name = "203 · 旧被";
    }
  }
  if (
    g instanceof T.SphereGeometry &&
    Math.abs(z + 1.104) < 0.02 &&
    Math.abs(y - 0.81) < 0.02 &&
    x > 1.2
  ) {
    const left = x < 1.5;
    mesh.name = "203 · 枕套";
    mesh.position.set(
      left ? 1.266 : 1.856,
      left ? 0.828 : 0.823,
      left ? -1.124 : -1.087,
    );
    mesh.rotation.y = left ? -0.054 : 0.061;
    const pillow = cushionForm(0.579, 0.211, 0.414);
    mesh.geometry = pillow;
    const pos = pillow.getAttribute("position");
    const { widthSegments: n, heightSegments: h } = pillow.parameters;
    const stitch = Array.from({ length: n + 1 }, (_, i) => {
      const point = new T.Vector3().fromBufferAttribute(
        pos,
        ((n + 1) * h) / 2 + i,
      );
      return point.applyEuler(mesh.rotation).add(mesh.position).toArray();
    });
    cord(0.00265, 0xa5b7ad, stitch, n);
    mesh.scale.setScalar(1);
  }
  if (
    g instanceof T.BoxGeometry &&
    Math.abs(z + 0.125) < 0.001 &&
    Math.abs(x - 1.565) < 0.002
  ) {
    const size = mesh.scale;
    mesh.geometry = bevel(size.x, size.y, size.z, y < 0.5 ? 0.016 : 0.04);
    size.setScalar(1);
  }
}
