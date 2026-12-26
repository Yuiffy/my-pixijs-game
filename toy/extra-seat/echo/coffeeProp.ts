import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const tau = 2 * Math.PI;
export const pi = Math.PI;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const marble = 0xffecd0;
export const jade = 0x235752;
export const gold = 0xd8a254;
export type Knot = [number, number, number];
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
export function seed(initial: number) {
  return () => {
    initial = (1664525 * initial + 1013904223) % 4294967296;
    return initial / 4294967296;
  };
}
export function enamel(tint: number, roughness = 0.36, map?: T.Texture) {
  return new T.MeshStandardMaterial({
    color: tint,
    roughness,
    metalness: 0.035,
    map: map || null,
    emissive: tint,
    emissiveIntensity: 0.064,
    emissiveMap: map || null,
  });
}
export function turned(profile: number[][], count = 48) {
  return new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    count,
  );
}
export function oval(x: number, y: number, z: number, a: number, b: number, d: number) {
  return new T.SphereGeometry(1, 16, 9).scale(a, b, d).translate(x, y, z);
}
export function rod(points: Knot[], r: number, sides = 10) {
  return new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(([x, y, z]) => V(x, y, z))),
    points.length * 4,
    r,
    sides,
  );
}
export function ring(r: number, y: number, size: number) {
  return new T.TorusGeometry(r, size, 6, 54).rotateX(pi / 2).translate(0, y, 0);
}

// A rigid part such as a cup, sleeve or saucer has one draw call. Colours
// are carried by vertices, including the hairline underglaze decorations.
export class Pottery {
  private pieces: T.BufferGeometry[] = [];
  add(geo: T.BufferGeometry, tint: number) {
    const tone = new T.Color(tint);
    const total = geo.attributes.position.count;
    const colors = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) tone.toArray(colors, i * 3);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    this.pieces.push(geo);
  }
  bake(parent: T.Object3D, smoothness = 0.37, glow = 0.052) {
    const geo = mergeGeometries(this.pieces);
    this.pieces = [];
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: smoothness, metalness: 0.043 });
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${glow.toFixed(4)};`,
      );
    };
    mat.customProgramCacheKey = () => `porcelain${glow}`;
    const part = new T.Mesh(geo, mat);
    parent.add(part);
    return part;
  }
}

export function saucer(set: Pottery, r: number, accent: number) {
  set.add(
    turned([
      [0.0001, 0],
      [r * 0.54, 0],
      [r * 0.78, 0.003],
      [r, 0.012],
      [r, 0.015],
      [r * 0.979, 0.016],
      [r * 0.698, 0.008],
      [r * 0.53, 0.007],
      [0.0001, 0.007],
    ]),
    marble,
  );
  set.add(ring(r * 0.935, 0.0148, 0.0011), accent);
  set.add(ring(r * 0.861, 0.0131, 0.00079), gold);
  set.add(ring(r * 0.506, 0.0073, 0.00065), 0xe4d1b4);
}

function square(w: number, d: number, r: number) {
  const path = new T.Shape();
  const x = w / 2;
  const z = d / 2;
  path.moveTo(x - r, z);
  path.lineTo(-x + r, z);
  path.quadraticCurveTo(-x, z, -x, z - r);
  path.lineTo(-x, -z + r);
  path.quadraticCurveTo(-x, -z, -x + r, -z);
  path.lineTo(x - r, -z);
  path.quadraticCurveTo(x, -z, x, -z + r);
  path.lineTo(x, z - r);
  path.quadraticCurveTo(x, z, x - r, z);
  return path;
}
function swept(w: number, d: number, y: number, r: number, h: number, lip = false) {
  const outline = square(w, d, r);
  if (lip) outline.holes.push(square(w - 0.016, d - 0.016, r - 0.008));
  return new T.ExtrudeGeometry(outline, {
    depth: h,
    bevelThickness: 0.0017,
    bevelSize: 0.0018,
    bevelSegments: 2,
    curveSegments: 5,
  })
    .rotateX(-pi / 2)
    .translate(0, y, 0);
}

function teaTowel() {
  const random = seed(3705);
  return paint(768, 536, (c) => {
    c.fillStyle = "#efe2bf";
    c.fillRect(0, 0, 768, 536);
    for (const pass of [0, 1]) {
      c.save();
      if (pass) {
        c.translate(768, 0);
        c.rotate(pi / 2);
      }
      const w = pass ? 536 : 768;
      const h = pass ? 768 : 536;
      for (let x = 0; x < w; x += 38) {
        c.fillStyle = "#88664719";
        c.fillRect(x, 0, 13, h);
        c.fillStyle = "#ffffff22";
        c.fillRect(x + 14, 0, 12, h);
      }
      for (const sign of [1, -1]) {
        const p = sign === 1 ? 0 : w;
        for (const [at, s] of [
          [12, 2],
          [20, 6],
          [31, 3],
          [36, 1],
        ]) {
          c.fillStyle = "#42736a";
          c.fillRect(p + sign * at, 0, s * sign, h);
        }
      }
      for (let i = 0; i < w; i += 2) {
        c.fillStyle = i % 4 === 0 ? "#69483117" : "#ffffff19";
        c.fillRect(i, 0, 1, h);
      }
      c.restore();
    }
    // Tea stains under the saucers. The near edge of each one is stronger.
    for (const [x, y, r] of [
      [176, 162, 132],
      [562, 145, 136],
      [349, 379, 171],
    ]) {
      const shade = c.createRadialGradient(x, y, 0, x, y, r);
      shade.addColorStop(0, "#391d11b2");
      shade.addColorStop(0.64, "#502e1771");
      shade.addColorStop(0.79, "#54311926");
      shade.addColorStop(1, "#4e2d1e00");
      c.fillStyle = shade;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let j = 0; j < 11000; j++) {
      c.fillStyle = random() > 0.5 ? "#34180917" : "#fff8de5e";
      c.fillRect(768 * random(), 536 * random(), 2, 1);
    }
  });
}
export function walnutTray() {
  const tray = new T.Group();
  const walnut = paint(512, 256, (c) => {
    const random = seed(551);
    c.fillStyle = "#a7542d";
    c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 713; i++) {
      const y = random() * 256;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(120, y - 5, 352, y + 3, 512, y);
      c.strokeStyle = i % 3 ? "#4f1e0a34" : "#ffbe7759";
      c.lineWidth = 0.23 + 0.78 * random();
      c.stroke();
    }
  });
  walnut.wrapS = T.RepeatWrapping;
  walnut.wrapT = T.RepeatWrapping;
  walnut.repeat.set(2.4, 4.1);
  const mat = enamel(0xffebd2, 0.44, walnut);
  tray.add(new T.Mesh(swept(0.529, 0.391, 0.0018, 0.038, 0.016), mat));
  tray.add(new T.Mesh(swept(0.52, 0.383, 0.018, 0.035, 0.027, true), mat));
  const linen = new T.ShapeGeometry(square(0.488, 0.35, 0.024)).rotateX(-pi / 2);
  const { position, uv } = linen.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, 0.5 - position.getX(i) / 0.488, 0.5 + position.getZ(i) / 0.35);
  const cloth = new T.Mesh(linen, enamel(0xffffff, 0.977, teaTowel()));
  cloth.position.y = 0.0201;
  tray.add(cloth);
  const trim = new Pottery();
  for (const side of [-1, 1]) {
    const handle = rod(
      [
        [0.259 * side, 0.033, -0.112],
        [0.283 * side, 0.034, -0.083],
        [0.287 * side, 0.034, 0],
        [0.283 * side, 0.034, 0.083],
        [0.259 * side, 0.033, 0.112],
      ],
      0.006,
    );
    trim.add(handle, gold);
    for (const d of [-0.112, 0.112]) trim.add(oval(0.257 * side, 0.034, d, 0.007, 0.008, 0.009), 0xba7f43);
  }
  trim.bake(tray, 0.27);
  return tray;
}

export function shadow(parent: T.Object3D, w: number, d: number, alpha = 0.39) {
  const map = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 7, 64, 64, 63);
    g.addColorStop(0, "#2c170b");
    g.addColorStop(0.47, "#391905e6");
    g.addColorStop(1, "#35180800");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const dark = new T.Mesh(
    new T.PlaneGeometry(w, d).rotateX(-pi / 2),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: alpha }),
  );
  parent.add(dark);
  return dark;
}
