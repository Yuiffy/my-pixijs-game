import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { half, pi, scene, vec } from "./art";
import {
  bevel,
  bronze,
  lacquer,
  type Profile,
  type ReunionFrame,
} from "./reunionCraft";
import { reunionEmpty, reunionSeats } from "./reunionPlan";

// A short octagonal ferrule needs only the side bevels. This saves most
// of the otherwise invisible triangles on the feet under the chairs.
function ferrule(w: number, h: number, d: number, r: number) {
  const g = new T.CylinderGeometry(1, 1, h, 8, 1, false, pi / 8);
  const p = g.getAttribute("position");
  const edge = (n: number, k: number) => Math.sign(n) * (0.5 * k - (Math.abs(n) > 0.7 ? 0 : r));
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i, edge(p.getX(i), w), p.getY(i), edge(p.getZ(i), d));
  }
  return g;
}
// Local-space mesh for furniture that must move. Bake the warm overhead light
// once, so all elements of a prop use one draw call and one transform.
export function furnishing(warmth = 1) {
  const pieces: T.BufferGeometry[] = [];
  const up = vec(0.15, 0.943, 0.37).normalize();
  const unit = vec(0, 0, 0);
  function add(g: T.BufferGeometry, c: number, shine = 0.06) {
    const base = new T.Color(c);
    const normal = g.getAttribute("normal");
    const position = g.getAttribute("position");
    const rgb = new Float32Array(normal.count * 3);
    for (let i = 0; i < normal.count; i++) {
      unit.fromBufferAttribute(normal, i);
      const nl = unit.dot(up);
      const l =
        warmth *
        (0.356 + 0.123 * unit.y + 0.079 * unit.z + 0.581 * Math.max(0, nl)) *
        (0.73 + 0.27 * Math.min(1, Math.max(0, position.getY(i)) * 5));
      const spec = Math.max(0, 0.61 * unit.y - 0.79 * unit.z) ** 15 * shine;
      rgb[3 * i] = base.r * l + spec;
      rgb[3 * i + 1] = 0.883 * base.g * l + 0.791 * spec;
      rgb[3 * i + 2] = 0.733 * base.b * l + 0.661 * spec;
    }
    g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    pieces.push(g);
  }
  function cuboid(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    r = 0,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    const g = r
      ? Math.max(w, d) < 0.061
        ? ferrule(w, h, d, r)
        : bevel(w, h, d, r)
      : new T.BoxGeometry(w, h, d);
    g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x, y, z);
    add(g, c);
  }
  function disk(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: number,
    n = 18,
  ) {
    add(new T.CylinderGeometry(r, r, h, n).translate(x, y, z), c);
  }
  function shape(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    ry = 0,
    rx = 0,
    rz = 0,
    count = 10,
  ) {
    const g = new T.SphereGeometry(
      0.5,
      count,
      Math.max(4, Math.floor(count * 0.58)),
    );
    g.scale(w, h, d).rotateZ(rz).rotateX(rx);
    g.rotateY(ry).translate(x, y, z);
    add(g, c);
  }
  function circlet(
    x: number,
    y: number,
    z: number,
    r: number,
    t: number,
    c: number,
    rx = half,
    ry = 0,
    n = 18,
  ) {
    const g = new T.TorusGeometry(r, t, 4, n)
      .rotateX(rx)
      .rotateY(ry)
      .translate(x, y, z);
    add(g, c, 0.23);
  }
  function vessel(
    x: number,
    y: number,
    z: number,
    p: Profile,
    c: number,
    n = 18,
  ) {
    const g = new T.LatheGeometry(
      p.map(([r, t]) => new T.Vector2(r, t)),
      n,
    );
    add(g.translate(x, y, z), c, 0.1);
  }
  function filament(points: number[][], r: number, c: number, n = 8) {
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map(([x, y, z]) => vec(x, y, z))),
        n,
        r,
        4,
      ),
      c,
    );
  }
  function finish() {
    const merged = mergeGeometries(pieces, false);
    for (const g of pieces) g.dispose();
    pieces.length = 0;
    return merged;
  }
  return { add, cuboid, disk, shape, circlet, vessel, filament, finish };
}
export type Furnishing = ReturnType<typeof furnishing>;
function chair() {
  const kit = furnishing(0.91);
  const { cuboid, circlet, shape, filament } = kit;
  const velvet = 0x9f3625;
  const brass = 0xd6a54b;
  // Padded, piped back, tapering legs and a pierced brass medallion.
  cuboid(0, 0.377, 0, 0.568, 0.09, 0.521, lacquer, 0.018);
  cuboid(0, 0.389, 0, 0.57, 0.016, 0.526, bronze);
  cuboid(0, 0.439, 0, 0.581, 0.085, 0.544, velvet, 0.044);
  cuboid(0, 0.812, -0.253, 0.556, 0.575, 0.077, lacquer, 0.027, 0, -0.09);
  cuboid(0, 0.812, -0.213, 0.465, 0.447, 0.085, velvet, 0.036, 0, -0.09);
  cuboid(0, 0.822, -0.285, 0.453, 0.464, 0.04, 0x7a2b27, 0.016, 0, -0.09);
  cuboid(0, 1.099, -0.283, 0.594, 0.087, 0.109, 0x6e3621, 0.041);
  cuboid(0, 1.113, -0.283, 0.585, 0.011, 0.111, brass);
  cuboid(0, 0.589, -0.241, 0.454, 0.009, 0.139, bronze);
  circlet(0, 0.816, -0.313, 0.102, 0.006, bronze, -0.087, 0, 30);
  circlet(0, 0.816, -0.315, 0.074, 0.003, brass, -0.087, 0, 22);
  shape(0, 0.816, -0.318, 0.044, 0.044, 0.025, brass, 0, 0, 0, 8);
  for (let i = 0; i < 8; i++) {
    const a = i * pi * 0.25;
    shape(
      0.048 * Math.sin(a),
      0.816 + 0.048 * Math.cos(a),
      -0.317 - 0.004 * Math.cos(a),
      0.015,
      0.03,
      0.012,
      bronze,
      0,
      0,
      -a,
      6,
    );
  }
  for (const s of [-1, 1]) {
    const x = s * 0.233;
    for (const t of [-1, 1]) {
      const z = t * 0.213;
      cuboid(
        x,
        0.177,
        z,
        0.042,
        0.357,
        0.042,
        lacquer,
        0,
        0,
        -t * 0.052,
        s * 0.047,
      );
      cuboid(
        x + s * 0.004,
        0.057,
        z + t * 0.007,
        0.047,
        0.102,
        0.046,
        bronze,
        0.004,
        0,
        -t * 0.052,
        s * 0.047,
      );
      cuboid(x, 0.316, z, 0.054, 0.084, 0.051, 0x502318, 0.008);
    }
    cuboid(x, 0.986, -0.298, 0.044, 0.131, 0.051, bronze, 0.013);
    cuboid(x, 0.73, -0.241, 0.051, 0.61, 0.054, lacquer, 0.012, 0, -0.113);
    cuboid(x, 0.611, -0.221, 0.052, 0.019, 0.052, brass);
    filament(
      [
        [s * 0.223, 0.597, -0.292],
        [s * 0.228, 0.776, -0.313],
        [s * 0.218, 1.023, -0.334],
        [s * 0.192, 1.053, -0.334],
        [0, 1.054, -0.337],
      ],
      0.003,
      brass,
    );
  }
  return kit.finish();
}
export function chairs(): ReunionFrame {
  const seats = [...reunionSeats, reunionEmpty];
  const group = new T.InstancedMesh(
    chair(),
    new T.MeshBasicMaterial({ vertexColors: true }),
    seats.length,
  );
  const hand = new T.Object3D();
  const last = seats.map(() => -1);
  const side = seats.map((_, i) => ({ 0: -1, 11: 1, 3: -1, 8: 1 })[i] || 0);
  function place(i: number, v: number) {
    const { x, z, yaw } = seats[i];
    const n = Math.min(1, v * 1.38);
    const h = n * n * (3 - 2 * n);
    const t = side[i] * h;
    const u = Math.sin(yaw);
    const w = Math.cos(yaw);
    const slide = 0.601 * t;
    const back = 0.186 * h;
    hand.position.set(x + w * slide - u * back, 0, z - u * slide - w * back);
    hand.rotation.y = yaw - 0.49 * t;
    hand.updateMatrix();
    group.setMatrixAt(i, hand.matrix);
  }
  seats.forEach((_, i) => place(i, 0));
  group.computeBoundingSphere();
  if (group.boundingSphere) group.boundingSphere.radius += 0.85;
  scene.add(group);
  return (_clock, progress) => {
    let dirty = false;
    for (let i = 0; i < seats.length; i++) {
      const value = progress[3 + i] || 0;
      if (!side[i] || last[i] === value) continue;
      last[i] = value;
      place(i, value);
      dirty = true;
    }
    if (dirty) group.instanceMatrix.needsUpdate = true;
  };
}
