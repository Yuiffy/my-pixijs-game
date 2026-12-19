import * as T from "three";
import { box, half, pi, pool, scene, tube } from "./art";
import { arc, base, lathe, oval, panel, ring, type XYZ } from "./insideCraft";
import { contact } from "./insideShade";

const wood = 0x613c2c;
const bronze = 0xc39954;
const cream = 0xf1dcc2;

function enamelLights() {
  const bulbs = new T.InstancedMesh(
    new T.SphereGeometry(0.5, 10, 7),
    new T.MeshBasicMaterial(),
    14,
  );
  const m = new T.Matrix4();
  let index = 0;
  for (const x of [-12, -6, 0, 6, 12]) {
    for (const z of [149, 155.46, 162.49]) {
      const inside = z === 155.46;
      const hue = inside ? 0xffc779 : x ? 0x91b3b4 : 0xc6a977;
      if (!x && inside) {
        pool(x, base + 2.71, z, 0xffc07b, 1.239);
        continue;
      }
      const h = base + 2.491 + 0.063 * Math.cos(x + z);
      tube(x, h + 0.102, z, x, base + 3, z, 0.008, 0x342b24);
      lathe(
        x,
        h,
        z,
        [
          [0.166, 0],
          [0.179, 0.012],
          [0.167, 0.026],
          [0.065, 0.099],
          [0.041, 0.123],
          [0.038, 0.145],
          [0, 0.146],
        ],
        inside ? 0x477363 : 0x506469,
        14,
      );
      lathe(
        x,
        h,
        z,
        [
          [0.03, 0.079],
          [0.165, 0.006],
        ],
        cream,
        14,
      );
      ring(x, h + 0.006, z, 0.172, 0.007, bronze, 14);
      bulbs.setMatrixAt(
        index,
        m.makeScale(0.094, 0.132, 0.094).setPosition(x, h - 0.014, z),
      );
      bulbs.setColorAt(index++, new T.Color(inside ? 0xffebab : 0xc3ddd5));
      pool(x, h - 0.124, z, hue, inside ? 2.361 : 2.228, 6.033);
    }
  }
  scene.add(bulbs);
}

function coatHook(side: number, z: number) {
  const yaw = -side * half;
  const at = (u: number, h: number, d: number): XYZ => [
    side * (6.893 - d),
    base + h,
    z + side * u,
  ];
  const shirt = side > 0 ? 0x4e666a : 0x574338;
  const dark = side > 0 ? 0x394e51 : 0x42352d;
  box(...at(0, 2.074, 0.024), 1.088, 0.112, 0.048, wood, 2, yaw);
  for (let i = -2; i <= 2; i++) {
    const u = i * 0.212;
    tube(...at(u, 2.042, 0.039), ...at(u, 2.094, 0.115), 0.012, bronze);
    oval(...at(u, 2.096, 0.115), 0.041, 0.042, 0.043, bronze, yaw, 0, 6);
  }
  arc(
    [
      at(-0.344, 1.832, 0.071),
      at(-0.21, 1.901, 0.074),
      at(-0.21, 2.046, 0.075),
      at(-0.174, 2.103, 0.081),
      at(-0.207, 2.14, 0.08),
      at(-0.264, 2.104, 0.08),
    ],
    0.009,
    bronze,
    10,
  );
  const top = -0.211;
  arc(
    [
      at(top - 0.216, 1.815, 0.071),
      at(top, 1.962, 0.071),
      at(top + 0.216, 1.812, 0.071),
    ],
    0.017,
    wood,
    6,
  );
  panel(shirt, 24, 10, (u, v) => {
    const t = 2 * u - 1;
    const w = 0.218 - 0.039 * Math.sin(pi * v) - 0.089 * v ** 11;
    const end =
      1.021 +
      0.916 * v -
      0.104 * Math.abs(t) ** 3 * v +
      0.013 * Math.sin(19 * u);
    const d =
      0.113 + 0.017 * Math.sin(9 * u * pi + 0.341 * v) + 0.042 * (1 - t * t);
    return at(top + t * w, end, d);
  });
  for (const s of [-1, 1]) {
    panel(dark, 8, 7, (u, v) => {
      const px = top + s * (0.248 - 0.082 * v) + 0.094 * (u - 0.5);
      const h =
        1.156 +
        0.655 * v +
        0.059 * Math.sin(pi * v) +
        0.033 * v * (1 - Math.abs(2 * u - 1));
      return at(px, h, 0.107 + 0.019 * Math.sin(u * 11 + v * 0.894));
    });
    panel(0x88745a, 6, 4, (u, v) => at(
        top + (u - 0.5) * 0.071 + s * (0.023 + 0.079 * v),
        1.693 + 0.231 * v - 0.067 * Math.abs(u - 0.5),
        0.176 - 0.026 * v,
      ),);
  }
  for (let j = 0; j < 5; j++) oval(
      ...at(top + 0.021, 1.17 + j * 0.112, 0.166),
      0.02,
      0.02,
      0.016,
      0xb1956b,
      yaw,
      0,
      6,
    );
  const bag = 0.343;
  for (const q of [-1, 1]) arc(
      [
        at(bag - 0.1, 1.745, 0.105),
        at(0.427, 2.067, 0.109 + 0.016 * q),
        at(bag + 0.118, 1.738, 0.108),
      ],
      0.009,
      0xa68959,
    );
  panel(0xbf9962, 12, 7, (u, v) => {
    const t = 2 * u - 1;
    const width = 0.144 + 0.021 * Math.sin(v * 3);
    return at(
      bag + t * width,
      1.36 + 0.39 * v + 0.042 * t * t * (1 - v),
      0.134 + 0.038 * (1 - t * t) + 0.009 * Math.sin(15 * u + v),
    );
  });
  box(...at(bag, 1.58, 0.178), 0.104, 0.077, 0.008, 0x925337, 5, yaw);
  box(...at(bag, 1.58, 0.184), 0.076, 0.009, 0.006, 0xaf8856, 5, yaw);
}

export function heirloomStand(x: number, z: number) {
  const office = z > 112 && z < 128;
  const banquet = z > 128 && z < 146;
  const color = office ? 0x406069 : banquet ? 0x86291c : wood;
  const metal = office ? 0x75868a : bronze;
  box(x, base + 0.451, z, 1.28, 0.902, 0.81, color, office ? 5 : 2);
  box(x, base + 0.897, z, 1.36, 0.08, 0.85, 0xdbc7a1, 0);
  contact(x, base + 0.015, z, 2.162, 1.521, 0.71);
  for (const s of [-1, 1]) {
    const u = z + 0.418 * s;
    for (let j = 0; j < 3; j++) {
      const h = base + 0.219 + j * 0.243;
      box(x, h, u, 1.178, 0.221, 0.028, color, office ? 5 : 2);
      box(x, h, u + 0.019 * s, 1.091, 0.168, 0.013, 0x342523);
      box(x, h, u + 0.027 * s, 1.074, 0.154, 0.012, color, office ? 5 : 2);
      box(x, h, u + 0.051 * s, 0.207, 0.023, 0.033, metal);
    }
    box(x + 0.642 * s, base + 0.458, z, 0.013, 0.697, 0.691, 0x31261e);
    box(
      x + 0.651 * s,
      base + 0.458,
      z,
      0.013,
      0.668,
      0.666,
      color,
      office ? 5 : 2,
    );
  }
  if (z > 146) for (let j = 0; j < 3; j++) {
      const h = base + 0.959 + 0.043 * j;
      box(
        x - 0.436,
        h,
        z - 0.118,
        0.18,
        0.043,
        0.266,
        j % 2 ? 0x684130 : 0x374444,
        5,
        0.076 * j,
      );
      box(
        x - 0.433,
        h + 0.022,
        z - 0.116,
        0.141,
        0.004,
        0.123,
        cream,
        5,
        0.079 * j,
      );
    }
}

export function livedIn() {
  enamelLights();
  coatHook(-1, 158.742);
  coatHook(1, 152.195);
  for (const x of [-7, -3.46, 3.46, 7]) box(x, base + 2.924, 155.5, 0.108, 0.131, 18.882, wood, 2);
  for (const z of [150.988, 155.483, 160.096]) box(0, base + 2.887, z, 29.788, 0.152, 0.163, 0x593526, 2);
  for (const s of [-1, 1]) {
    box(s * 7, base + 2.732, 155.51, 0.205, 0.082, 3.201, wood, 2);
    for (const z of [154, 157]) {
      const x = s * 7;
      box(x, base + 1.34, z, 0.253, 2.688, 0.097, wood, 2);
      box(x, base + 0.897, z, 0.267, 0.092, 0.11, bronze);
      box(x, base + 2.597, z, 0.271, 0.088, 0.117, bronze);
    }
  }
}
