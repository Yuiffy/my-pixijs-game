import * as T from "three";
import { fixed, pi, scene } from "./art";

export const base = -7.2;
export const tau = pi * 2;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export type XYZ = [number, number, number];
export type Shape = (u: number, v: number) => XYZ;
export type Ink = (c: CanvasRenderingContext2D) => void;

// Use the game's normal static batches for curved furniture, fabrics and
// crockery, so they receive the same local lights and shadows as the room.
export function panel(
  color: number | ((u: number, t: number) => number),
  columns: number,
  rows: number,
  shape: Shape,
  material = 5,
) {
  const geometry = new T.PlaneGeometry(1, 1, columns, rows);
  const pos = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  const pigment =
    typeof color === "number" ? undefined : new Float32Array(pos.count * 3);
  const tint = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = shape(uv.getX(i), uv.getY(i));
    pos.setXYZ(i, x, y, z);
    if (pigment && typeof color !== "number") tint.setHex(color(uv.getX(i), uv.getY(i))).toArray(pigment, i * 3);
  }
  geometry.computeVertexNormals();
  fixed(geometry, typeof color === "number" ? color : 0xffffff, material);
  // fixed queues the geometry for a later light bake. Store painted colour
  // before fuse() so it receives the same shadow and light as the furniture.
  if (pigment) geometry.getAttribute("color").array.set(pigment);
}
// Turn a profile whose lip, glaze and foot have separate fired colours.
// Stripes are part of the surface, so they never hover above a bowl.
export function porcelain(
  x: number,
  y: number,
  z: number,
  sections: [number, number, number][],
  segments: number,
  depthRatio = 1,
) {
  const route = (t: number) => sections[Math.round(t * (sections.length - 1))];
  panel(
    (u, t) => route(t)[2],
    segments,
    sections.length - 1,
    (u, t) => {
      const [r, h] = route(t);
      const a = u * tau;
      return [x + r * Math.sin(a), y + h, z + r * depthRatio * Math.cos(a)];
    },
  );
}
export function lathe(
  x: number,
  y: number,
  z: number,
  profile: [number, number][],
  color: number,
  segments = 16,
  material = 5,
) {
  const curve = profile.map(([r, h]) => new T.Vector2(r, h));
  const shape = new T.LatheGeometry(curve, segments);
  fixed(shape.translate(x, y, z), color, material);
}
export function ring(
  x: number,
  y: number,
  z: number,
  radius: number,
  thickness: number,
  color: number,
  segments = 18,
) {
  fixed(
    new T.TorusGeometry(radius, thickness, 4, segments)
      .rotateX(-pi / 2)
      .translate(x, y, z),
    color,
    5,
  );
}
export function oval(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  angle = 0,
  tilt = 0,
  detail = 8,
) {
  const g = new T.SphereGeometry(0.5, detail, Math.ceil(detail * 0.667));
  fixed(
    g.scale(w, h, d).rotateZ(tilt).rotateY(angle).translate(x, y, z),
    color,
    5,
  );
}
// Short tinted drop shadows for objects on a table. Kept in the same
// batch, with the centre hidden by the object that casts each shadow.
export function footprint(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  color: number,
  angle = 0,
) {
  const g = new T.CircleGeometry(0.5, 13);
  fixed(
    g
      .scale(w, d, 1)
      .rotateX(-pi / 2)
      .rotateY(angle)
      .translate(x, y, z),
    color,
    5,
  );
}
export function arc(
  points: XYZ[],
  radius: number,
  color: number,
  segments = 9,
) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  fixed(new T.TubeGeometry(curve, segments, radius, 5), color, 5);
}

const corners = [
  [-0.5, -0.5],
  [0.5, -0.5],
  [-0.5, 0.5],
  [0.5, 0.5],
];
// One texture atlas and draw per space for all of its framed prints, notes,
// packaging, and screen graphics. Sheet selection and tint can vary per item.
export class Prints {
  private paper = document.createElement("canvas");
  private cursor = 0;
  private positions: number[] = [];
  private uv: number[] = [];
  private colors: number[] = [];
  private indices: number[] = [];
  private image: T.BufferAttribute | undefined;
  private tint: T.BufferAttribute | undefined;
  private v = new T.Vector3();
  private euler = new T.Euler();
  constructor(
    private cols = 4,
    private rows = 4,
    private tileWidth = 384,
    private tileHeight = 256,
  ) {
    this.paper.width = cols * tileWidth;
    this.paper.height = rows * tileHeight;
  }
  paint(width: number, height: number, draw: Ink) {
    const cell = this.cursor++;
    if (cell >= this.rows * this.cols) throw new RangeError("Print sheet is full");
    const c = this.paper.getContext("2d")!;
    const x = (cell % this.cols) * this.tileWidth;
    const y = Math.floor(cell / this.cols) * this.tileHeight;
    c.save();
    c.translate(x, y);
    c.scale(this.tileWidth / width, this.tileHeight / height);
    c.beginPath();
    c.rect(0, 0, width, height);
    c.clip();
    draw(c);
    c.restore();
    return cell;
  }
  private coords(cell: number, i: number): [number, number] {
    const u = 0.5 + corners[i][0] * (1 - 4 / this.tileWidth);
    const v = 0.5 + corners[i][1] * (1 - 4 / this.tileHeight);
    return [
      ((cell % this.cols) + u) / this.cols,
      1 - (Math.floor(cell / this.cols) + 1 - v) / this.rows,
    ];
  }
  add(
    cell: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw = 0,
    color = 0xffffff,
    pitch = 0,
    roll = 0,
  ) {
    const start = this.positions.length / 3;
    const tint = new T.Color(color);
    this.euler.set(pitch, yaw, roll, "YXZ");
    for (let i = 0; i < 4; i++) {
      const [dx, dy] = corners[i];
      this.v.set(dx * w, dy * h, 0).applyEuler(this.euler);
      this.positions.push(x + this.v.x, y + this.v.y, z + this.v.z);
      this.uv.push(...this.coords(cell, i));
      this.colors.push(tint.r, tint.g, tint.b);
    }
    this.indices.push(
      start,
      start + 1,
      start + 2,
      start + 2,
      start + 1,
      start + 3,
    );
    return start;
  }
  replace(start: number, cell: number) {
    if (!this.image) return;
    for (let i = 0; i < 4; i++) this.image.setXY(start + i, ...this.coords(cell, i));
    this.image.needsUpdate = true;
  }
  intensity(start: number, power: number) {
    if (!this.tint) return;
    for (let i = 0; i < 4; i++) {
      const offset = (start + i) * 3;
      this.tint.setXYZ(
        start + i,
        this.colors[offset] * power,
        this.colors[offset + 1] * power,
        this.colors[offset + 2] * power,
      );
    }
    this.tint.needsUpdate = true;
  }
  mount() {
    const map = new T.CanvasTexture(this.paper);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const g = new T.BufferGeometry();
    this.image = new T.Float32BufferAttribute(this.uv, 2);
    this.tint = new T.Float32BufferAttribute(this.colors, 3);
    g.setAttribute("position", new T.Float32BufferAttribute(this.positions, 3));
    g.setAttribute("uv", this.image);
    g.setAttribute("color", this.tint);
    g.setIndex(this.indices);
    const material = new T.MeshBasicMaterial({
      map,
      vertexColors: true,
      alphaTest: 0.32,
    });
    scene.add(new T.Mesh(g, material));
  }
}

// Soft rectangular solids for upholstery and bedding. Keep the centre deep
// and pull the seams tight where the fabric gathers at each corner.
export function cushion(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  pitch = 0,
  roll = 0,
  steps = 24,
) {
  const curve = (q: number, k: number) => Math.sign(q) * Math.abs(q) ** k;
  const sn = Math.sin(pitch);
  const cs = Math.cos(pitch);
  const sl = Math.sin(roll);
  const cl = Math.cos(roll);
  panel(color, steps, 10, (u, v) => {
    const a = u * tau;
    const phi = pi * (v - 0.5);
    const radius = curve(Math.cos(phi), 0.39);
    const dx = curve(Math.sin(a), 0.441) * radius * w * 0.5;
    const dz = curve(Math.cos(a), 0.441) * radius * d * 0.5;
    const crease = 0.068 * Math.sin(23 * dx + 4 * dz) * radius ** 4;
    const dy = h * (0.5 * curve(Math.sin(phi), 0.72) + crease);
    const up = dy * cs - dz * sn;
    return [
      x + cl * dx - sl * up,
      y + cl * up + sl * dx,
      z + dy * sn + dz * cs,
    ];
  });
}

export function plant(x: number, z: number, h: number) {
  lathe(
    x,
    base,
    z,
    [
      [0.169, 0.012],
      [0.184, 0.036],
      [0.236, 0.391],
      [0.257, 0.438],
      [0.254, 0.493],
      [0.22, 0.49],
      [0.213, 0.437],
    ],
    0xb78662,
    24,
  );
  lathe(
    x,
    base,
    z,
    [
      [0.21, 0.438],
      [0.198, 0.451],
      [0.002, 0.457],
    ],
    0x392820,
  );
  ring(x, base + 0.469, z, 0.257, 0.009, 0xb88441, 23);
  for (let j = 0; j < 16; j++) {
    const a = j * 2.399 + 0.387 * x;
    const spread = 0.169 + 0.293 * Math.abs(Math.sin(j * 2.345));
    const tip =
      base + 0.47 + (h - 0.46) * (0.532 + 0.448 * Math.abs(Math.cos(7.7 * j)));
    const sx = Math.sin(a);
    const sz = Math.cos(a);
    const px = x + sx * spread;
    const pz = z + sz * spread;
    arc(
      [
        [x, base + 0.451, z],
        [x + 0.147 * spread * sx, base + 0.79, z],
        [px, tip, pz],
      ],
      0.0077,
      0x364424,
      6,
    );
    const len = 0.181 + 0.064 * Math.cos(a * 1.975);
    const color = [0x537344, 0x38604a, 0x677f3d, 0x3c5936][j % 4];
    const leaf = (u: number, v: number): XYZ => {
      const side = (u - 0.5) * 0.19 * Math.sin(pi * v) ** 0.67;
      const sag = 0.071 * Math.sin(pi * v);
      return [
        px + sx * len * v + sz * side,
        tip +
          0.059 * v +
          sag -
          0.177 * v ** 3 +
          0.088 * side +
          0.013 * Math.abs(2 * u - 1),
        pz + sz * len * v - sx * side,
      ];
    };
    panel(color, 3, 7, leaf);
    panel(color, 3, 7, (u, v) => leaf(1 - u, v));
  }
}
