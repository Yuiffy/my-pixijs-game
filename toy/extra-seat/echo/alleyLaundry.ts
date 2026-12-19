import * as T from "three";
import {
  box,
  bright,
  fixed,
  glow,
  half,
  pi,
  plane,
  pool,
  scene,
  tube,
} from "./art";
import { block, decoys } from "./plan";
import {
  bone,
  bottle,
  bronze,
  coal,
  cord,
  cream,
  dice,
  dusk,
  gradient,
  grain,
  metal,
  pick,
  range,
  ring,
  soft,
  spindle,
  textPlate,
  unlit,
  walnut,
  wine,
} from "./reunionCraft";

const enamel = 0xd1d6cf;
const gray = 0x9aa5a1;
const gasket = 0x1c2c2f;
const mint = 0x3a6869;
const mid = 0.499;
type Place = { x: number; z: number; s: number; index: number };
function positions() {
  const result: Place[] = [];
  for (const side of [-1, 1]) {
    for (const s of [-1, 1]) {
      for (const radius of [2, 3, 7.2]) {
        const x = radius * side;
        const z = 10 - 2.38 * s;
        const index = decoys
          .slice(0, 2)
          .findIndex((d) => d.x === x && Math.abs(d.z - z) < 0.6);
        result.push({ x, z, s, index });
      }
    }
  }
  return result;
}
function repeat(
  g: T.BufferGeometry,
  m: T.Material,
  at: Place[],
  y: number,
  a: number,
) {
  const mesh = new T.InstancedMesh(g, m, at.length);
  const p = new T.Object3D();
  at.forEach(({ x, z, s }, i) => {
    p.position.set(x, y, z + s * a);
    p.rotation.y = s < 0 ? pi : 0;
    p.updateMatrix();
    mesh.setMatrixAt(i, p.matrix);
  });
  scene.add(mesh);
}
function housing({ x, z, s, index }: Place) {
  const front = (d: number) => z + s * d;
  const side = x - s * 0.298;
  const active = index !== -1;
  const shell = active ? 0xe9e1c9 : enamel;
  block(x - 0.45, x + 0.45, z - 0.43, z + 0.43, 1.04);
  soft(x, 0.554, z, 0.881, 1.038, 0.836, shell, 0.029);
  box(x, 1.086, z, 0.884, 0.045, 0.844, shell);
  box(x, 0.059, z, 0.789, 0.098, 0.765, gasket);
  box(x, 0.143, front(0.418), 0.819, 0.11, 0.016, gray);
  box(x, 0.189, front(0.426), 0.823, 0.011, 0.017, metal);
  box(side, 0.142, front(0.428), 0.15, 0.081, 0.018, metal);
  box(x, 0.95, front(0.426), 0.834, 0.191, 0.033, active ? 0x295152 : 0x485559);
  box(x, 0.843, front(0.429), 0.857, 0.017, 0.021, gray);
  box(x, 0.907, front(0.424), 0.039, 0.073, 0.152, coal);
  box(x, 0.894, front(0.519), 0.113, 0.11, 0.04, active ? mint : metal);
  box(x, 0.917, front(0.542), 0.066, 0.018, 0.009, coal);
  for (const q of [-1, 1]) {
    box(x + q * 0.384, 0.554, z, 0.112, 0.896, 0.817, gray);
    box(x + q * 0.314, 0.267, front(0.416), 0.097, 0.074, 0.019, metal);
    for (let k = 0; k < 4; k++) {
      box(
        x + q * 0.314,
        0.251 + k * 0.01,
        front(0.43),
        0.065,
        0.006,
        0.006,
        coal,
      );
    }
    for (let k = 0; k < 5; k++) {
      box(
        x + q * 0.442,
        0.411,
        z - 0.187 + k * 0.091,
        0.009,
        0.389,
        0.016,
        metal,
      );
    }
  }
  const drum = (
    r: number,
    d: number,
    offset: number,
    c: number,
    count = 24,
  ) => {
    const g = new T.CylinderGeometry(r, r, d, count)
      .rotateX(half)
      .translate(x, mid, front(offset));
    fixed(g, c, 5);
  };
  drum(0.344, 0.035, 0.425, gasket, 30);
  drum(0.322, 0.026, 0.449, metal, 30);
  drum(0.297, 0.021, 0.466, 0xb3b8ae, 30);
  drum(0.273, 0.027, 0.481, 0x263338, 28);
  ring(x, mid, front(0.487), 0.267, 0.014, coal, 0, 0, 28);
  box(side, mid, front(0.478), 0.072, 0.186, 0.052, gray);
  tube(
    x + s * 0.315,
    mid - 0.079,
    front(0.499),
    x + s * 0.315,
    mid + 0.084,
    front(0.499),
    0.02,
    metal,
  );
  for (const k of [-1, 1]) {
    tube(
      x + s * 0.315,
      mid + k * 0.07,
      front(0.464),
      x + s * 0.315,
      mid + k * 0.07,
      front(0.502),
      0.018,
      metal,
    );
  }
  tube(
    x + s * 0.279,
    0.961,
    front(0.451),
    x + s * 0.279,
    0.961,
    front(0.499),
    0.057,
    metal,
  );
  tube(
    x + s * 0.279,
    0.961,
    front(0.482),
    x + s * 0.279,
    0.961,
    front(0.513),
    0.045,
    gray,
  );
  box(x + s * 0.29, 0.986, front(0.515), 0.007, 0.032, 0.006, gasket);
  const hoseX = x - 0.266 * s;
  cord(
    0.018,
    0x838a81,
    [
      [hoseX, 1.072, z - 0.361 * s],
      [hoseX, 1.162, z - 0.357 * s],
      [hoseX - 0.084, 1.241, z - 0.386 * s],
      [hoseX - 0.085, 1.36, z - 0.414 * s],
    ],
    7,
  );
  box(hoseX - 0.085, 1.398, z - 0.493 * s, 0.092, 0.124, 0.106, metal);
  box(
    hoseX - 0.085,
    1.436,
    z - 0.422 * s,
    0.121,
    0.027,
    0.024,
    active ? wine : dusk,
  );
  if (Math.abs(x) < 2.4 || Math.abs(x) > 6) {
    bottle(
      x - 0.137 * s,
      1.109,
      z - 0.117 * s,
      0.27,
      0.075,
      active ? 0xc08436 : 0x5d8e84,
      cream,
    );
    spindle(x - 0.137 * s, 1.217, z - 0.117 * s, 0.076, 0.073, cream, 12);
    bottle(x + 0.11 * s, 1.109, z - 0.181 * s, 0.217, 0.056, 0xaab9b3, mint);
    if (active) {
      box(x, 1.119, front(0.167), 0.329, 0.017, 0.152, 0xdfc29e, 5, 0.058);
      box(x - 0.095, 1.132, front(0.166), 0.064, 0.012, 0.119, wine, 5, 0.058);
    }
  } else {
    for (let j = 0; j < 2; j++) {
      soft(
        x + 0.053 * s,
        1.165 + j * 0.111,
        z - 0.006,
        0.524,
        0.107,
        0.459,
        j ? 0x7f8d8a : 0xaf9277,
        0.041,
        5,
        0.071 - 0.181 * j,
      );
    }
  }
}
function drumLoad(red: boolean) {
  return unlit(224, 224, (c, w, h) => {
    c.fillStyle = "#0e1c24";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 64; j++) {
      const r = range(65, 113);
      const a = dice() * pi * 2;
      c.fillStyle = "#a8d7d928";
      c.beginPath();
      c.arc(112 + r * Math.cos(a), 112 + r * Math.sin(a), 2.1, 0, pi * 2);
      c.fill();
    }
    for (let i = 0; i < 11; i++) {
      c.save();
      c.translate(range(21, 204), range(105, 218));
      c.rotate(range(-0.718, 0.656));
      const tint = pick(
        red
          ? ["#7e4038", "#9f443c", "#613d3d", "#855449"]
          : ["#38565b", "#3d5a66", "#304059", "#516763"],
      );
      const cloth = c.createLinearGradient(0, -48, 0, 32);
      cloth.addColorStop(0, "#111f27");
      cloth.addColorStop(0.42, tint);
      cloth.addColorStop(0.62, "#24343c");
      cloth.addColorStop(0.849, tint);
      cloth.addColorStop(1, "#17262a");
      c.fillStyle = cloth;
      c.beginPath();
      c.moveTo(-71, -15);
      c.bezierCurveTo(-23, -56, 7, -3, 31, -36);
      c.quadraticCurveTo(52, -52, 72, -7);
      c.lineTo(58, 36);
      c.bezierCurveTo(23, 13, 0, 59, -55, 19);
      c.closePath();
      c.fill();
      c.strokeStyle = "#cfdfd328";
      c.lineWidth = 2.183;
      c.beginPath();
      c.moveTo(-62, -2);
      c.bezierCurveTo(-32, -28, 14, 12, 57, -22);
      c.stroke();
      c.restore();
    }
    for (let i = 0; i < 126; i++) {
      const px = range(8, 216);
      const py = range(145, 218);
      c.fillStyle = "#cde7db46";
      c.beginPath();
      c.arc(px, py, range(0.72, 3.93), 0, 2 * pi);
      c.fill();
    }
    const shade = c.createRadialGradient(112, 112, 46, 112, 112, 112);
    shade.addColorStop(0, "#07263715");
    shade.addColorStop(0.73, "#101c2683");
    shade.addColorStop(1, "#07141bf3");
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);
    grain(c, w, h, 4100, 0.116);
  });
}
function glass() {
  return unlit(
    192,
    192,
    (c, w, h) => {
      const g = c.createRadialGradient(96, 99, 34, 96, 96, 99);
      g.addColorStop(0, "#1c3f420f");
      g.addColorStop(0.7, "#6a84842b");
      g.addColorStop(1, "#1121267b");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#c0dde04a";
      c.beginPath();
      c.ellipse(57, 31, 34, 7, -0.499, 0, 2 * pi);
      c.fill();
      c.strokeStyle = "#d7f4ee52";
      c.lineWidth = 1.76;
      c.beginPath();
      c.arc(96, 96, 84, 2.65, 4.06);
      c.stroke();
      for (let i = 0; i < 183; i++) {
        const x = dice() * w;
        const y = dice() * h;
        c.fillStyle = "#aececd37";
        c.beginPath();
        c.arc(x, y, range(0.43, 1.61), 0, 2 * pi);
        c.fill();
      }
    },
    true,
  );
}
function controls(isCoin: boolean) {
  return unlit(416, 82, (c, w, h) => {
    gradient(
      c,
      0,
      0,
      w,
      h,
      isCoin
        ? ["#315961", "#213537", "#183339"]
        : ["#2f3f44", "#253738", "#344140"],
    );
    c.fillStyle = "#16202a";
    c.fillRect(13, 12, 111, 54);
    c.font = "bold 29px Consolas, monospace";
    c.fillStyle = isCoin ? "#b1ddd6" : "#719592";
    c.fillText(isCoin ? "03.00" : "- - -", 23, 48);
    c.fillStyle = isCoin ? "#ead18d" : "#84969c";
    c.font = "bold 18px Microsoft YaHei";
    c.fillText(isCoin ? "投币洗衣" : "预约洗衣", 133, 33);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i === 2 && isCoin ? "#e4ca75" : "#61716c";
      c.fillRect(247 + i * 17, 24, 11, 11);
      c.fillStyle = "#acb7a4";
      c.fillRect(247 + i * 17, 48, 11, 7);
    }
    for (let i = 0; i < 8; i++) {
      c.fillStyle = "#b4b7a8";
      c.fillRect(322 + 11 * i, 10 + (i % 2), 5, 2);
    }
    grain(c, w, h, 1400, 0.092);
  });
}
function coinUnits() {
  const units = positions();
  const fixedLoads = units.filter((d) => d.index < 0);
  const moving = units.filter((d) => d.index >= 0);
  for (const u of units) housing(u);
  const lens = new T.CircleGeometry(0.251, 30);
  repeat(
    new T.PlaneGeometry(0.781, 0.159),
    controls(false),
    fixedLoads,
    0.958,
    0.445,
  );
  repeat(
    new T.PlaneGeometry(0.781, 0.159),
    controls(true),
    moving,
    0.958,
    0.445,
  );
  repeat(lens, drumLoad(false), fixedLoads, mid, 0.495);
  repeat(lens, glass(), units, mid, 0.509);
  const signal = moving.map(({ x, z, s, index }) => {
    const g = new T.Mesh(lens, drumLoad(index === 0));
    g.position.set(x, mid, z + s * 0.495);
    g.rotation.y = s < 0 ? pi : 0;
    scene.add(g);
    const display = textPlate(
      x - 0.266 * s,
      0.955,
      z + s * 0.453,
      0.201,
      0.073,
      s < 0 ? pi : 0,
      "运转中",
      "#ffcb74",
      "#522e22",
    );
    const halo = glow(x, mid, z + s * 0.547, 0x6ab8d1, 0.643, 0.644, 0.031);
    const lamp = plane(
      bright(0xd8a249),
      x,
      0.826,
      z + s * 0.444,
      0.526,
      0.013,
      s < 0 ? pi : 0,
    );
    return { g, index, halo, display, lamp, angle: 0, velocity: 0 };
  });
  let last = 0;
  return (time: number, washerMask: number) => {
    const dt = Math.max(0, Math.min(0.05, time - last));
    last = time;
    for (const item of signal) {
      const active = Math.floor(washerMask / 2 ** item.index) % 2 === 1;
      item.velocity +=
        ((active ? 5.6 : 0) - item.velocity) *
        (1 - Math.exp(-dt * (active ? 6 : 4)));
      item.angle = (item.angle + dt * item.velocity) % (2 * pi);
      item.g.rotation.z = item.angle;
      item.display.visible = active;
      item.lamp.visible = active;
      item.halo.material.opacity = active
        ? 0.154 + 0.047 * Math.sin(13 * time)
        : 0.016;
    }
  };
}
function plumbing() {
  for (const z of [7, 13]) {
    const s = z === 7 ? 1 : -1;
    for (const side of [-1, 1]) {
      const x = side * 4.597;
      const face = z + 0.158 * s;
      tube(side * 1.249, 2.472, face, side * 7.874, 2.472, face, 0.041, metal);
      tube(
        side * 1.249,
        2.628,
        face,
        side * 7.874,
        2.628,
        face,
        0.031,
        0x8d5849,
      );
      for (let i = 0; i < 5; i++) {
        const xx = side * (1.634 + 1.468 * i);
        box(xx, 2.551, face, 0.041, 0.269, 0.124, dusk);
        tube(xx, 2.613, face, xx, 2.751, face, 0.027, metal);
      }
      for (const r of [2.483, 7.737]) {
        const pos = side * r;
        tube(pos, 1.308, face, pos, 2.484, face, 0.024, metal);
        tube(pos, 1.944, face, pos, 1.944, face + 0.056 * s, 0.03, mint);
        ring(pos, 1.944, face + 0.059 * s, 0.071, 0.013, wine, 0, 0, 14);
      }
      pool(x - side * 1.716, 2.066, z + 1.317 * s, 0x95b8b8, 1.11, 3.852);
      pool(x + side * 2.096, 2.13, z + 1.337 * s, 0xc7c9b1, 0.902, 3.562);
    }
  }
}
function steamPress() {
  const x = 5.718;
  const z = 7.638;
  block(x - 0.801, x + 0.801, z - 0.481, z + 0.413, 0.899, "laundry");
  box(x, 0.461, z, 1.544, 0.732, 0.773, 0x7b6951, 2);
  box(x, 0.849, z, 1.572, 0.062, 0.801, 0xb4ada0, 1);
  for (const s of [-1, 1]) {
    box(x + s * 0.372, 0.473, z + 0.407, 0.713, 0.606, 0.047, walnut, 2);
    box(x + s * 0.112, 0.554, z + 0.438, 0.044, 0.149, 0.022, bronze);
  }
  box(x + 0.327, 0.892, z, 0.659, 0.021, 0.478, metal);
  box(x + 0.327, 0.905, z, 0.59, 0.014, 0.429, 0x34494a);
  box(x + 0.327, 0.919, z, 0.526, 0.009, 0.367, 0x546465);
  cord(
    0.017,
    metal,
    [
      [x + 0.312, 0.912, z - 0.288],
      [x + 0.312, 1.113, z - 0.288],
      [x + 0.312, 1.191, z - 0.164],
      [x + 0.312, 1.148, z - 0.058],
      [x + 0.312, 1.098, z - 0.054],
    ],
    8,
  );
  bottle(x - 0.659, 0.883, z - 0.142, 0.291, 0.068, 0x38605f, bone);
  for (let i = 0; i < 3; i++) {
    soft(
      x - 0.313,
      0.914 + i * 0.086,
      z,
      0.363,
      0.076,
      0.385,
      i === 1 ? 0x556e71 : cream,
      0.031,
      5,
      0.073 * i,
    );
  }
}
function ticketBooth() {
  // Leave the tagged tickets on the counter exposed for the keepsake model.
  const x = -6;
  const z = 7.555;
  for (const s of [-1, 1]) {
    box(x + s * 0.323, 0.521, z + 0.379, 0.581, 0.591, 0.024, 0x885434, 2);
    box(x + s * 0.115, 0.658, z + 0.402, 0.053, 0.024, 0.029, bronze);
    box(x + s * 0.582, 0.906, z, 0.044, 0.014, 0.763, metal);
  }
  soft(
    x + 0.41,
    0.982,
    z - 0.149,
    0.241,
    0.162,
    0.21,
    0x45514d,
    0.019,
    5,
    0.044,
  );
  for (let j = 0; j < 3; j++) {
    box(x + 0.409, 0.973 + j * 0.037, z - 0.035, 0.172, 0.016, 0.01, cream);
  }
  box(x - 0.453, 0.926, z - 0.121, 0.257, 0.042, 0.279, cream, 5, 0.063);
  box(x - 0.453, 0.951, z - 0.121, 0.252, 0.007, 0.243, wine, 5, 0.063);
  spindle(x - 0.453, 0.992, z - 0.127, 0.04, 0.089, 0x532e1e, 12);
  tube(x - 0.483, 0.917, z + 0.134, x - 0.241, 0.917, z + 0.19, 0.008, coal);
  textPlate(
    x,
    0.387,
    z + 0.405,
    0.557,
    0.116,
    0,
    "停 售",
    "#9a815b",
    "#402a27",
  );
  pool(x, 1.334, 8.16, 0xe1b685, 0.831, 1.831);
}
export function coinLaundry() {
  const update = coinUnits();
  plumbing();
  steamPress();
  ticketBooth();
  return update;
}
