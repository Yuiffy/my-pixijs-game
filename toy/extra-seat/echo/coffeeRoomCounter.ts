import * as T from "three";
import { F, StudioBuild, pi, half, print, tau, type XYZ } from "./studioBuild";
import { brass, dark, green, walnut } from "./coffeeTable";

const cream = 0xf7edd4;
const chrome = 0xcfc5b0;
const steel = 0x5d6467;
const iron = 0x262624;

export function mug(b: StudioBuild, x: number, y: number, z: number, handle: number, tint = cream) {
  // Distant stacks of upside-down china have no visible mouth.
  if (z > 7 || y >= 1.66) {
    b.cyl(x, y + 0.039, z, 0.04, 0.075, tint, F.glass);
    b.cyl(x, y + 0.067, z, 0.042, 0.006, green, F.glass);
    b.box(x + handle * 0.046, y + 0.041, z, 0.036, 0.033, 0.012, tint, F.glass);
    return;
  }
  b.cyl(x, y + 0.005, z, 0.034, 0.01, tint, F.glass);
  b.cyl(x, y + 0.041, z, 0.041, 0.072, tint, F.glass);
  b.cyl(x, y + 0.073, z, 0.042, 0.009, tint, F.glass);
  b.cyl(x, y + 0.078, z, 0.035, 0.002, 0x6d503a, F.matte);
  b.cyl(x, y + 0.067, z, 0.042, 0.004, green, F.glass);
  b.rim(x + 0.043 * handle, y + 0.044, z, 0.052, 0.055, tint, F.glass);
}

function gauge() {
  return print(173, 173, (c, w, h) => {
    c.fillStyle = "#e4d8c2";
    c.fillRect(0, 0, w, h);
    c.translate(86.5, 86.5);
    for (let i = 0; i <= 32; i++) {
      c.save();
      c.rotate(-2.38 + (4.76 * i) / 32);
      c.fillStyle = i > 24 ? "#ae3327" : "#323124";
      c.fillRect(-1.36, -77, 2.72, i % 4 ? 9 : 22);
      c.restore();
    }
    c.font = "19px Georgia";
    c.fillStyle = "#2e271b";
    c.fillText("bar", -11, 42);
    c.rotate(-0.45);
    c.fillStyle = "#b83e1f";
    c.fillRect(-2, -68, 4, 86);
  });
}

function espresso(b: StudioBuild) {
  const x = -2.44;
  const z = 6.12;
  for (const side of [-1, 1]) for (const dz of [-0.226, 0.226]) {
      b.cyl(x + 0.501 * side, 1.084, z + dz, 0.039, 0.055, iron, F.metal);
      b.cyl(x + 0.501 * side, 1.102, z + dz, 0.042, 0.017, chrome, F.metal);
    }
  // Heavy enamel base, mirrored drip tray and stainless retaining rails.
  b.box(x, 1.135, z, 1.257, 0.077, 0.668, green, F.glass);
  b.box(x, 1.171, z - 0.187, 1.194, 0.027, 0.307, chrome, F.metal);
  for (let i = 0; i < 53; i++) b.box(x + (i - 26) * 0.021, 1.186, z - 0.186, 0.011, 0.003, 0.249, iron, F.metal);
  b.box(x, 1.351, z + 0.142, 1.129, 0.391, 0.294, steel, F.metal);
  b.box(x, 1.351, z - 0.013, 0.921, 0.343, 0.023, iron, F.metal);
  b.box(x, 1.553, z, 1.263, 0.198, 0.665, green, F.glass);
  for (const y of [1.479, 1.632]) b.box(x, y, z - 0.321, 1.264, 0.02, 0.041, brass, F.metal);
  b.box(x, 1.649, z, 1.278, 0.022, 0.677, chrome, F.metal);
  for (const s of [-1, 1]) {
    b.box(x + s * 0.577, 1.349, z + 0.079, 0.107, 0.388, 0.399, green, F.glass);
    b.box(x + s * 0.582, 1.339, z - 0.123, 0.087, 0.29, 0.019, chrome, F.metal);
    b.cyl(x + s * 0.523, 1.558, z - 0.35, 0.064, 0.085, iron, F.metal, 0, half);
    b.cyl(x + s * 0.523, 1.558, z - 0.397, 0.039, 0.014, brass, F.metal, 0, half);
    b.cyl(x + s * 0.523, 1.558, z - 0.406, 0.024, 0.009, iron, F.matte, 0, half);
    b.rod([x + s * 0.527, 1.655, z - 0.274], [x + s * 0.527, 1.747, z - 0.274], 0.006, chrome);
    b.rod([x + s * 0.527, 1.655, z + 0.263], [x + s * 0.527, 1.747, z + 0.263], 0.006, chrome);
    b.rod([x + s * 0.527, 1.747, z + 0.263], [x + s * 0.527, 1.747, z - 0.274], 0.006, chrome);
    for (const t of [-1, 1]) b.rod([x - 0.527, 1.69, z + t * 0.262], [x + 0.527, 1.69, z + t * 0.262], 0.005, chrome);
    const sx = x + s * 0.237;
    for (let j = -2; j <= 2; j++) {
      b.cyl(sx + j * 0.058, 1.553, z - 0.345, 0.02, 0.027, steel, F.metal, 0, half);
      b.cyl(
        sx + j * 0.058,
        1.553,
        z - 0.359,
        0.014,
        0.001,
        j === 2 ? 0xd5482d : 0xe8c281,
        j === 1 ? F.bulb : F.glass,
        0,
        half,
      );
    }
    b.cyl(sx, 1.434, z - 0.192, 0.084, 0.061, chrome, F.metal);
    b.cyl(sx, 1.399, z - 0.192, 0.066, 0.032, iron, F.metal);
    b.cyl(sx, 1.377, z - 0.192, 0.061, 0.024, chrome, F.metal);
    const stem: XYZ = [sx, 1.392, z - 0.214];
    const end: XYZ = [sx + s * 0.088, 1.362, z - 0.468];
    b.rod(stem, end, 0.013, chrome);
    b.rod([sx + s * 0.04, 1.381, z - 0.343], end, 0.022, dark, F.wood);
    b.ball(...end, 0.044, 0.044, 0.044, dark, F.wood);
    for (const t of [-1, 1]) b.rod([sx, 1.389, z - 0.189], [sx + t * 0.031, 1.335, z - 0.193], 0.008, chrome);
    mug(b, sx, 1.188, z - 0.193, s);
    for (let j = 0; j < 5; j++) {
      const top = 1.663 + 0.069 * (j % 3);
      for (let k = 1.663; k <= top; k += 0.069) mug(b, x + s * (0.082 + j * 0.095), k, z - 0.093, s);
    }
  }
  const dial = new T.Mesh(new T.CircleGeometry(0.057, 32), new T.MeshBasicMaterial({ map: gauge() }));
  dial.position.set(x, 1.556, z - 0.352);
  dial.rotation.y = pi;
  b.scene.add(dial);
  b.rim(x, 1.556, z - 0.352, 0.128, 0.128, brass, F.metal);
  b.rod([x + 0.583, 1.5, z + 0.082], [x + 0.711, 1.421, z + 0.108], 0.012, chrome);
  // The wand is hinged here by the barista animation.
  b.ball(x + 0.711, 1.421, z + 0.108, 0.049, 0.049, 0.049, steel, F.metal);
}

function grinder(b: StudioBuild) {
  const x = -3.578;
  const z = 6.213;
  b.cyl(x, 1.08, z - 0.112, 0.203, 0.046, iron, F.glass);
  b.cyl(x, 1.302, z, 0.133, 0.428, green, F.glass);
  b.cyl(x, 1.509, z, 0.162, 0.048, brass, F.metal);
  b.cyl(x, 1.533, z, 0.157, 0.024, steel, F.metal);
  b.cyl(x, 1.669, z, 0.171, 0.272, 0x572b19, F.glass, 0, pi, 0, true);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) {
      const a = ((i + 0.5 * (j % 2)) * tau) / 9;
      const r = 0.092 + j * 0.0108;
      b.ball(
        x + r * Math.cos(a),
        1.56 + j * 0.031,
        z + r * Math.sin(a),
        0.056,
        0.026,
        0.043,
        j % 2 ? 0x65371e : 0x472415,
        F.glass,
        a,
        0.16,
      );
    }
  b.cyl(x, 1.756, z, 0.169, 0.008, 0xac9474, F.metal);
  b.cyl(x, 1.818, z, 0.19, 0.026, iron, F.glass);
  b.cyl(x, 1.849, z, 0.038, 0.049, dark, F.wood);
  b.cyl(x, 1.41, z - 0.119, 0.063, 0.132, steel, F.metal, 0, half);
  b.rod([x, 1.413, z - 0.169], [x, 1.292, z - 0.226], 0.037, steel);
  b.cyl(x, 1.161, z - 0.232, 0.083, 0.12, chrome, F.metal, 0, pi, 0, true);
}

function bun(b: StudioBuild, x: number, y: number, z: number, k: number) {
  const tilt = (k % 5) * 0.234;
  b.ball(x, y + 0.053, z, 0.214, 0.12, 0.205, 0xba6121, F.matte, tilt);
  b.ball(x, y + 0.088, z, 0.201, 0.079, 0.191, 0xefa23b, F.matte, tilt);
  for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) {
      const hx = 0.028 * i;
      const r = 0.088 - 0.005 * i * i;
      const a = tilt + s * 0.781;
      const at = (t: number): XYZ => [
        x + hx * Math.cos(a) + r * t * Math.sin(a),
        y + 0.127 - i * i * 0.0021 - 0.023 * t * t,
        z - hx * Math.sin(a) + r * t * Math.cos(a),
      ];
      b.rod(at(-1), at(0), 0.0028, 0x9c581a, F.matte);
      b.rod(at(0), at(1), 0.0028, 0x9c581a, F.matte);
    }
}
function oven(b: StudioBuild) {
  const x = 2.71;
  const z = 6.144;
  b.box(x, 1.112, z, 1.922, 0.115, 0.664, walnut, F.wood);
  b.box(x, 1.735, z, 1.883, 0.094, 0.627, green, F.glass);
  b.box(x, 1.68, z, 1.787, 0.028, 0.547, 0xffb852, F.bulb);
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) b.box(x + s * 0.902, 1.425, z + 0.283 * d, 0.029, 0.62, 0.029, brass, F.metal);
    b.box(x, 1.444 + 0.266 * s, z - 0.3, 1.876, 0.016, 0.026, brass, F.metal);
  }
  for (let row = 0; row < 2; row++) {
    const y = 1.183 + 0.254 * row;
    b.box(x, y, z, 1.785, 0.024, 0.57, steel, F.metal);
    b.box(x, y + 0.015, z, 1.741, 0.006, 0.521, 0xd4c090, F.cloth);
    b.box(x, y + 0.006, z - 0.275, 1.766, 0.026, 0.012, brass, F.metal);
    for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) {
        if ((i === 2 || i === 1) && s < 0 && !row) continue;
        bun(b, x + 0.238 * i, y + 0.017, z + 0.119 * s, i + row);
      }
    b.glow(x, y + 0.212, z - 0.218, 2.861, 0.891, 0xffbb52, 0.166);
  }
  const glare = print(512, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    for (let i = 0; i <= 22; i++) g.addColorStop(i / 22, i % 5 ? "#b9cbd20c" : "#ede8da38");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const glass = new T.Mesh(
    new T.PlaneGeometry(1.771, 0.51),
    new T.MeshBasicMaterial({ map: glare, transparent: true, depthWrite: false }),
  );
  glass.position.set(x, 1.433, z - 0.304);
  glass.rotation.y = pi;
  b.scene.add(glass);
  const tag = print(416, 128, (c, w, h) => {
    c.fillStyle = "#fff3c7";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#85311b";
    c.lineWidth = 4;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.font = "bold 76px KaiTi";
    c.fillStyle = "#992f1c";
    c.fillText("菠萝包 8", 36, 92);
  });
  b.panel(tag, x + 0.57, 1.207, z - 0.322, 0.349, 0.109, pi, 0xf8e6ce);
}

export function coffeeFixtures(b: StudioBuild) {
  espresso(b);
  grinder(b);
  oven(b);
}
