import * as T from "three";
import {
  ball,
  box,
  bright,
  fixed,
  glow,
  half,
  deferredPaint,
  paint,
  pi,
  plane,
  pool,
  scene,
  tube,
  vec,
} from "./art";
import { block, clamp } from "./plan";
import type { ReunionState } from "./reunionPlan";

export type ReunionFrame = (
  clock: number,
  progress: readonly number[],
  second?: boolean,
  playerZ?: number,
  state?: ReunionState,
) => void;
export const bone = 0xf2e8d5;
export const bronze = 0xb38242;
export const coal = 0x1a2124;
export const walnut = 0x8a573b;
export const oak = 0xc39162;
export const metal = 0x788689;
export const dusk = 0x1a3336;
export const wine = 0x8f251e;
export const cream = 0xece0c7;
export const mist = 0x97ada6;
export const silk = 0xdcc3a7;
export const lacquer = 0x5f2c24;

let seed = 932181;
export function dice() {
  seed = Math.imul(1664525, seed) + 1013904223;
  if (seed < 0) seed += 4294967296;
  return seed / 4294967296;
}
export function range(a: number, b: number) {
  return a + (b - a) * dice();
}
export function pick<TT>(options: TT[]) {
  return options[Math.floor(dice() * options.length)];
}

export function solid(x: number, z: number, w: number, d: number, h = 3) {
  return block(
    x - w * 0.5,
    x + w * 0.5,
    z - d * 0.5,
    z + d * 0.5,
    h,
    "reunion",
  );
}
export function wall(
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  c: number,
  index = 0,
  trim = 0,
) {
  solid(x, z, w, d, h);
  box(x, h * 0.5, z, w, h, d, c, index);
  if (trim) box(x, 0.064, z, w + 0.038, 0.129, d + 0.038, trim, 2);
}
export function floorAt(
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  c: number,
  index = 1,
  top = 0xc9c0a8,
) {
  box(x, -0.078, z, w, 0.156, d, c, index);
  box(x, h + 0.061, z, w, 0.122, d, top, 0);
}

// A compact filleted box. The middle quads span the flat parts; the border
// quads approximate a rounded edge with analytic normals at both tangents.
export function soften(g: T.BoxGeometry, r: number) {
  const pos = g.getAttribute("position");
  const normals = g.getAttribute("normal");
  const { width: w, height: h, depth: d } = g.parameters;
  const halfSize = vec(w, h, d).multiplyScalar(0.5);
  const inner = halfSize.clone().subScalar(r);
  const p = vec(0, 0, 0);
  const q = vec(0, 0, 0);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    q.set(
      Math.sign(p.x) * inner.x,
      Math.sign(p.y) * inner.y,
      Math.sign(p.z) * inner.z,
    );
    p.set(
      Math.abs(p.x) > halfSize.x * 0.7 ? Math.sign(p.x) : 0,
      Math.abs(p.y) > halfSize.y * 0.7 ? Math.sign(p.y) : 0,
      Math.abs(p.z) > halfSize.z * 0.7 ? Math.sign(p.z) : 0,
    ).normalize();
    normals.setXYZ(i, p.x, p.y, p.z);
    p.multiplyScalar(r).add(q);
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  return g;
}
export function bevel(w: number, h: number, d: number, r: number) {
  return soften(
    new T.BoxGeometry(w, h, d, 3, 3, 3),
    Math.min(w * 0.48, h * 0.48, d * 0.48, r),
  );
}
export function soft(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: number,
  r = 0.026,
  mat = 5,
  ry = 0,
  rx = 0,
  rz = 0,
) {
  const g = bevel(w, h, d, r);
  g.rotateZ(rz);
  g.rotateX(rx);
  g.rotateY(ry);
  g.translate(x, y, z);
  fixed(g, c, mat);
}
export function ellipse(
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
  col = 12,
) {
  const g = new T.SphereGeometry(
    0.5,
    col,
    Math.max(5, Math.ceil(col * 0.62)),
  ).scale(w, h, d);
  g.rotateZ(rz);
  g.rotateX(rx);
  g.rotateY(ry);
  g.translate(x, y, z);
  fixed(g, c, 5);
}
export function ring(
  x: number,
  y: number,
  z: number,
  r: number,
  t: number,
  c: number,
  ry = 0,
  rx = half,
  segments = 24,
) {
  fixed(
    new T.TorusGeometry(r, t, 5, segments)
      .rotateX(rx)
      .rotateY(ry)
      .translate(x, y, z),
    c,
    5,
  );
}
// Profiles are [radius, height] tuples ascending the outside then returning
// down the inside of a vessel. They share normals around the seam.
export type Profile = [number, number][];
export function turned(
  x: number,
  y: number,
  z: number,
  profile: Profile,
  c: number,
  segments = 24,
  ry = 0,
  rx = 0,
  mat = 5,
) {
  const g = new T.LatheGeometry(
    profile.map(([r, h]) => new T.Vector2(r, h)),
    segments,
  );
  g.rotateX(rx);
  g.rotateY(ry);
  g.translate(x, y, z);
  fixed(g, c, mat);
}
export function spindle(
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  c: number,
  segments = 24,
  mat = 5,
) {
  fixed(new T.CylinderGeometry(r, r, h, segments).translate(x, y, z), c, mat);
}
export function cord(radius: number, c: number, knots: number[][], n = 12) {
  const curve = new T.CatmullRomCurve3(knots.map(([x, y, z]) => vec(x, y, z)));
  fixed(new T.TubeGeometry(curve, n, radius, 5), c, 5);
}
export function surface(
  nx: number,
  ny: number,
  point: (u: number, v: number) => T.Vector3,
  c: number,
  mat = 5,
  reverse = false,
) {
  const g = new T.PlaneGeometry(1, 1, nx, ny);
  const p = g.getAttribute("position");
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const a = point(reverse ? 1 - i / nx : i / nx, j / ny);
      p.setXYZ(i + j * (nx + 1), a.x, a.y, a.z);
    }
  }
  g.computeVertexNormals();
  fixed(g, c, mat);
}
export function shadowAt(
  x: number,
  z: number,
  w: number,
  d: number,
  angle = 0,
  y = 0.012,
  opacity = 0.73,
) {
  const m = new T.MeshBasicMaterial({
    map: shadeMap(),
    color: 0x070709,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  return plane(m, x, y, z, w, d, angle, 0, -half);
}
const shadeMap = deferredPaint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 3, 64, 64, 64);
  g.addColorStop(0, "white");
  g.addColorStop(0.44, "#fff9");
  g.addColorStop(1, "#fff0");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});

export type Ink = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export function unlit(w: number, h: number, draw: Ink, alpha = false) {
  const map = paint(w, h, draw);
  return new T.MeshBasicMaterial({
    map,
    transparent: alpha,
    depthWrite: !alpha,
  });
}
const labels = new Map<string, T.MeshBasicMaterial>();
// Small die-cut decals use transparent backgrounds and no default HUD outline.
export function textPlate(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
  text: string,
  ink = "#d9c9a0",
  bg = "",
  rot = 0,
  size = 256,
) {
  const id = [text, ink, bg, size, Math.round((w / h) * 100)].join("_");
  if (!labels.has(id)) {
    labels.set(
      id,
      unlit(
        size,
        clamp(Math.round((size * h) / w), 40, 512),
        (c, W, H) => {
          if (bg) {
            c.fillStyle = bg;
            c.fillRect(0, 0, W, H);
          }
          c.fillStyle = ink;
          c.font = `600 ${Math.floor(H * 0.73)}px "Microsoft YaHei",sans-serif`;
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(text, W * 0.5, H * 0.53, W * 0.93);
        },
        !bg || bg.length > 7,
      ),
    );
  }
  return plane(labels.get(id)!, x, y, z, w, h, angle, rot);
}
export function gradient(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[],
  vertical = false,
) {
  const g = c.createLinearGradient(
    x,
    y,
    vertical ? x : x + w,
    vertical ? y + h : y,
  );
  colors.forEach((value, i) => g.addColorStop(i / (colors.length - 1), value));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
const paperTiles = new Map<number, HTMLCanvasElement>();
export function grain(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  n: number,
  amount = 0.16,
) {
  // The rug alone used to submit 124,000 tiny fillRects. Reuse a sheet
  // of speckles of similar density, varying its offset on each surface.
  const density = n / (w * h);
  const bucket = Math.max(1 / 32, Math.min(0.5, 2 ** Math.ceil(Math.log2(density))));
  const start = seed;
  let tile = paperTiles.get(bucket);
  if (!tile) {
    tile = document.createElement("canvas");
    tile.width = 233;
    tile.height = 191;
    const pen = tile.getContext("2d", { willReadFrequently: true })!;
    pen.globalAlpha = 0.42;
    const dots = Math.round(bucket * tile.width * tile.height);
    for (let i = 0; i < dots; i++) {
      pen.fillStyle = dice() < 0.49 ? "#0b1619" : "#fff6df";
      pen.fillRect(dice() * tile.width, dice() * tile.height, range(1, 2.1), range(0.4, 2));
    }
    paperTiles.set(bucket, tile);
    seed = start;
  }
  const pattern = c.createPattern(tile, "repeat")!;
  pattern.setTransform(new DOMMatrix().translate(start % tile.width, start % tile.height));
  c.save();
  c.fillStyle = pattern;
  c.globalAlpha = Math.min(1, (amount * density) / (0.42 * bucket));
  c.fillRect(0, 0, w, h);
  c.restore();
  // Keep furniture and lights in exactly the same seeded positions.
  for (let i = 0; i < n * 5; i++) dice();
}
export function haze(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  const g = c.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function sconce(
  x: number,
  y: number,
  z: number,
  color: number,
  power: number,
  radius: number,
) {
  pool(x, y - 0.055, z, color, power, radius);
  spindle(x, y + 0.029, z, 0.103, 0.052, coal, 18);
  const mesh = new T.Mesh(
    new T.CylinderGeometry(0.091, 0.091, 0.014, 20),
    bright(color),
  );
  mesh.position.set(x, y, z);
  scene.add(mesh);
  glow(x, y - 0.032, z, color, 1.23, 0.69, 0.25);
}
export function footLights(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  c: number,
) {
  box(x, y + 0.013, z, w + 0.057, 0.067, d + 0.053, coal);
  box(x, y + 0.038, z, w + 0.104, 0.014, d + 0.104, metal);
  plane(bright(c), x, y - 0.026, z, w, d, 0, 0, -half).rotateX(pi);
  glow(x, y - 0.04, z, c, w + 0.46, 0.32, 0.27);
}

// A clock face visible both in the apartment and in the restaurant.
export function clockFace(
  x: number,
  y: number,
  z: number,
  r: number,
  ry: number,
  minute: number,
) {
  const u = Math.sin(ry);
  const v = Math.cos(ry);
  tube(x, y, z, x + u * 0.06, y, z + v * 0.06, r + 0.023, coal);
  const map = unlit(
    256,
    256,
    (c, W, H) => {
      c.translate(W / 2, H / 2);
      c.fillStyle = "#b1aa90";
      c.beginPath();
      c.arc(0, 0, 126, 0, pi * 2);
      c.fill();
      c.fillStyle = "#2e2e30";
      c.font = "bold 24px Cambria";
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (let j = 0; j < 60; j++) {
        const a = (j * pi) / 30;
        c.save();
        c.rotate(a);
        c.fillRect(-1.5, -118, 3, j % 5 ? 5 : 10);
        c.restore();
        if (!(j % 5)) {
          c.fillText(String(j / 5 || 12), 90 * Math.sin(a), -90 * Math.cos(a));
        }
      }
      c.save();
      c.rotate(((-60 + minute) * pi) / 360);
      c.fillRect(-4, -70, 8, 83);
      c.restore();
      c.save();
      c.rotate((minute * pi) / 30);
      c.fillRect(-2.75, -104, 5.5, 120);
      c.restore();
      c.fillStyle = "#822920";
      c.beginPath();
      c.arc(0, 0, 7, 0, 2 * pi);
      c.fill();
    },
    true,
  );
  plane(map, x + u * 0.067, y, z + v * 0.067, r * 2, r * 2, ry);
}
export function potted(
  x: number,
  y: number,
  z: number,
  size = 0.4,
  leaves = 12,
  china = 0x97482f,
) {
  const h = size * 0.72;
  turned(
    x,
    y,
    z,
    [
      [0, 0],
      [size * 0.316, 0],
      [size * 0.359, h * 0.071],
      [size * 0.465, h * 0.884],
      [size * 0.501, h * 0.907],
      [size * 0.498, h * 0.978],
      [size * 0.465, h],
      [size * 0.43, h],
      [size * 0.407, h * 0.79],
      [0, h * 0.8],
    ],
    china,
    18,
  );
  spindle(x, y + h * 0.91, z, size * 0.431, 0.01, 0x43281d, 16);
  for (let i = 0; i < leaves; i++) {
    const a = i * 2.399;
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    const k = size * range(0.76, 1.532);
    const dy = h + size * range(0.324, 1.19);
    const width = size * range(0.243, 0.464);
    const height = size * range(0.57, 1.035);
    const bend = 0.98 + 0.32 * Math.cos(i * 1.756);
    const fy = y + dy;
    cord(
      0.014 * size,
      0x546939,
      [
        [x, y + h * 0.9, z],
        [x + dx * k * 0.128, fy - dy * 0.236, z + dz * k * 0.128],
        [x + dx * k * 0.345, fy, z + dz * k * 0.345],
      ],
      4,
    );
    const c = pick([0x355841, 0x427043, 0x627746, 0x82974b, 0x497047]);
    // Twist each blade about its centre vein, with the oldest tips turned
    // towards the sill. A curved petiole joins it to the centre of the pot.
    const surfacePoint = (u: number, v: number) => {
      const q =
        width * (u - 0.5) * Math.sin(pi * v) ** 0.734 * (1.1 - 0.414 * v);
      const radius = k * (0.345 + 0.663 * v - 0.048 * v * v);
      const fold = Math.abs(q) * 0.34 + q * 0.47 * Math.sin(a + 1.581 * v);
      return vec(
        x + dx * radius + q * dz,
        fy + height * v * (1 - bend * v) + fold,
        z + dz * radius - q * dx,
      );
    };
    surface(2, 6, surfacePoint, c);
    surface(2, 6, surfacePoint, c, 5, true);
    surface(
      1,
      5,
      (u, v) => {
        const point = surfacePoint(0.5 + 0.039 * (u - 0.5), v * 0.911);
        point.y += size * 0.005;
        return point;
      },
      0xa3a756,
    );
  }
}
export function bottle(
  x: number,
  y: number,
  z: number,
  h: number,
  r: number,
  c: number,
  cap: number,
) {
  turned(
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.88, 0],
      [r, h * 0.05],
      [r, h * 0.62],
      [r * 0.93, h * 0.72],
      [r * 0.46, h * 0.79],
      [r * 0.39, h * 0.98],
      [0, h],
    ],
    c,
    12,
  );
  tube(x, y + h * 0.907, z, x, y + h, z, r * 0.45, cap);
}
export function teacup(
  x: number,
  y: number,
  z: number,
  r = 0.043,
  h = 0.072,
  color = bone,
  tea = 0x753917,
) {
  turned(
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.7, 0],
      [r, h],
      [r * 0.9, h],
      [r * 0.8, h * 0.7],
      [0, h * 0.7],
    ],
    color,
    16,
  );
  spindle(x, y + h * 0.84, z, r * 0.845, 0.002, tea, 16);
}
export function smallLamp(
  x: number,
  y: number,
  z: number,
  s = 1,
  color = 0xffc37d,
) {
  spindle(x, y + 0.018 * s, z, 0.125 * s, 0.032 * s, coal);
  tube(x, y, z, x, y + 0.36 * s, z, 0.01 * s, bronze);
  const shade = new T.Mesh(
    new T.CylinderGeometry(0.096 * s, 0.159 * s, 0.212 * s, 28),
    bright(color),
  );
  shade.position.set(x, y + 0.35 * s, z);
  scene.add(shade);
  for (const yy of [0.244, 0.456]) {
    ring(x, y + yy * s, z, yy < 0.3 ? 0.16 * s : 0.095 * s, 0.0065 * s, bronze);
  }
  pool(x, y + 0.312 * s, z, color, 1.62 * s, 2.4 * s);
  glow(x, y + 0.306 * s, z, color, 1.5 * s, 1.62 * s, 0.36);
}
export function orange(x: number, y: number, z: number, r: number) {
  ellipse(x, y + r * 0.85, z, r * 2, r * 1.74, r * 2, 0xf5842d, 0, 0, 0, 9);
  ball(x, y + r * 1.67, z, 0.44 * r, 0.36 * r, 0.44 * r, 0x66552a);
}
