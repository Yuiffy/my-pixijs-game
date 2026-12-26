import * as T from "three";
import { F, half, pi, print, type StudioBuild } from "./studioBuild";
import { hei, song, stock } from "./studioSigns";
import { wire } from "./studioStreet";

const plaster = 0xe0d3ad;
const trim = 0xb8a983;
const tile = 0x345b4c;
const iron = 0x474336;
const { old, dark, steel, brass } = stock;

function arches(b: StudioBuild) {
  const shape = new T.Shape();
  shape.moveTo(-2.3, 3.92);
  shape.lineTo(2.3, 3.92);
  shape.lineTo(2.3, 2.738);
  shape.lineTo(1.923, 2.738);
  shape.bezierCurveTo(1.826, 3.251, 1.306, 3.368, 0, 3.368);
  shape.bezierCurveTo(-1.306, 3.368, -1.826, 3.251, -1.923, 2.738);
  shape.lineTo(-2.3, 2.738);
  shape.closePath();
  const g = new T.ExtrudeGeometry(shape, { depth: 0.553, bevelEnabled: false, curveSegments: 13 });
  const span = 19;
  g.setAttribute("finish", new T.InstancedBufferAttribute(new Float32Array(span).fill(F.plaster), 1));
  const arch = new T.InstancedMesh(g, b.surfaces, span);
  for (let i = 0; i < span; i++) {
    const x = (i - 9) * 4.6;
    arch.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0, -5.139));
    arch.setColorAt(i, new T.Color(plaster));
  }
  arch.name = "骑楼 · 拱券";
  arch.computeBoundingSphere();
  b.scene.add(arch);
}

function column(b: StudioBuild, x: number) {
  const z = -4.85;
  b.box(x, 1.57, z, 0.461, 3.14, 0.482, plaster, F.plaster);
  b.box(x, 0.444, z, 0.543, 0.888, 0.556, tile, F.tile);
  for (const [y, w, h, c] of [
    [0.063, 0.621, 0.126, iron],
    [0.907, 0.59, 0.103, trim],
    [0.969, 0.545, 0.042, plaster],
    [2.726, 0.584, 0.131, trim],
    [2.803, 0.654, 0.077, plaster],
    [2.934, 0.723, 0.19, plaster],
  ]) {
    b.box(x, y, z, w, h, w, c, F.plaster);
  }
  for (const side of [-1, 1]) {
    b.box(x + side * 0.163, 1.848, z, 0.042, 1.607, 0.518, trim, F.plaster);
    b.box(x, 1.848, z + side * 0.171, 0.522, 1.607, 0.057, trim, F.plaster);
  }
  b.box(x, 3.55, -2.419, 0.227, 0.239, 4.864, trim, F.plaster);
  b.box(x, 3.449, -2.42, 0.272, 0.066, 4.865, plaster, F.plaster);
}

function shopName(text: string, subtitle: string, color: string) {
  return print(1050, 180, (c, w, h) => {
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#d6b179";
    c.lineWidth = 3;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.textAlign = "center";
    c.font = `bold 87px ${song}`;
    c.fillStyle = "#f6ddaf";
    c.fillText(text, w * 0.5, 102, w - 80);
    c.font = `29px ${hei}`;
    c.fillText(subtitle, w * 0.5, 149, w - 80);
  });
}
function neighbours(b: StudioBuild) {
  b.box(0, 3.857, -2.644, 91, 0.414, 5.321, plaster, F.plaster);
  b.box(0, 3.576, -3.864, 89, 0.104, 0.089, old, F.wood);
  for (const sign of [-1, 1]) {
    const px = sign * 24.51;
    b.box(px, 1.845, 0.39, 35.02, 3.69, 0.734, trim, F.plaster);
    for (let i = 0; i < 7; i++) {
      const x = (9.43 + i * 4.86) * sign;
      const color = (i + sign + 1) % 3 === 0 ? 0x879992 : i % 2 ? 0x726754 : 0x8f8266;
      b.box(x, 1.349, -0.011, 4.534, 2.695, 0.062, color, F.red);
      b.box(x, 0.054, -0.036, 4.531, 0.103, 0.092, iron, F.metal);
      b.box(x, i ? 2.963 : 3.243, -0.045, 4.585, 0.596, 0.162, i % 2 ? old : tile, F.wood);
      if (!i) b.box(x, 2.825, -0.01, 4.585, 0.273, 0.134, 0x4a493e, F.metal);
      for (const side of [-1, 1]) {
        b.box(x + side * 2.269, 1.346, -0.042, 0.09, 2.696, 0.111, iron, F.metal);
        b.box(x + side * 2.43, 1.796, -0.054, 0.193, 3.592, 0.211, plaster, F.plaster);
        b.box(x + side * 1.232, 0.632, -0.069, 0.411, 0.043, 0.053, iron, F.metal);
      }
    }
    const center = 9.43 * sign;
    const shop =
      sign > 0
        ? shopName("广  记  修  理  店", "配 锁   ·   手 表   ·   电 器", "#16393a")
        : shopName("春  和  凉  茶", "廿 四 味   ·   竹 蔗 茅 根 水", "#672e1e");
    b.panel(shop, center, 3.244, -0.133, 4.419, 0.569, pi, 0xd4cbb1);
    const signNo = print(270, 142, (c, w, h) => {
      c.fillStyle = "#133a72";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#ebecdc";
      c.lineWidth = 4;
      c.strokeRect(6, 6, w - 12, h - 12);
      c.textAlign = "center";
      c.fillStyle = "#f5f4df";
      c.font = `bold 28px ${hei}`;
      c.fillText("榕 荫 路", w / 2, 42);
      c.font = `bold 73px ${hei}`;
      c.fillText(sign > 0 ? "86" : "90", w / 2, 118);
    });
    b.panel(signNo, sign * 7.24, 2.23, -0.099, 0.371, 0.194, pi);
    // Thin canvas awning with a fluted hem near the next stretch of shops.
    for (let i = 0; i < 21; i++) {
      const x = sign * 14.31 + (i - 10) * 0.22;
      const fabric = i % 2 ? 0xe3d3a6 : sign > 0 ? 0x477066 : 0x984127;
      b.box(x, 2.91, -0.703, 0.222, 0.039, 1.489, fabric, F.cloth, 0, -0.271);
      b.box(x, 2.628, -1.414, 0.224, 0.18, 0.03, fabric, F.cloth);
      b.cyl(x, 2.537, -1.419, 0.11, 0.033, fabric, F.cloth, 0, half);
    }
  }
  for (let j = -7; j <= 7; j++) {
    const x = j * 4.6;
    column(b, x + 2.3);
    b.box(x, 3.615, -1.53, 0.437, 0.075, 0.437, iron, F.metal);
    b.cyl(x, 3.528, -1.53, 0.189, 0.131, brass, F.metal);
    b.cyl(x, 3.449, -1.53, 0.164, 0.054, 0xffeca9, F.bulb);
    if (Math.abs(j) < 3) b.glow(x, 3.401, -1.53, 1.546, 0.962, 0xffbe6d, 0.364);
  }
  // Backlit corner-blocks complete the street in both directions.
  for (const s of [-1, 1]) {
    b.box(s * 37.3, 5.8, -6.158, 3.661, 11.91, 25.171, 0x8c8f7e, F.plaster);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) {
        b.box(s * 35.44, 1.73 + k * 3.83, -3.053 * i, 0.083, 2.342, 1.867, 0x314b4d, F.glass);
      }
  }
  arches(b);
}

function curb(b: StudioBuild) {
  b.box(0, -0.117, -2.83, 86, 0.234, 5.66, 0xa5a28b, F.wet);
  b.box(0, -0.218, -10.174, 92, 0.201, 9.121, 0x626362, F.brick);
  b.box(0, -0.137, -16.13, 92, 0.243, 2.969, 0x998e79, F.wet);
  b.box(0, 5.65, -17.7, 92, 11.972, 0.16, 0xffffff, F.dawn);
  for (const z of [-5.62, -14.699]) {
    b.box(0, -0.074, z, 88, 0.182, 0.216, 0xb6b19b, F.plaster);
  }
  for (const x of [-11.5, -2.3, 6.9, 16.1]) {
    b.box(x, 0.004, -5.365, 0.694, 0.01, 0.244, 0x1d2524, F.glass);
    for (let i = 0; i < 14; i++) b.box(x + (i - 6.5) * 0.048, 0.014, -5.36, 0.024, 0.018, 0.238, steel, F.metal);
  }
  // Metal rail and striped safety posts at the opposite pavement.
  for (let j = -14; j <= 14; j++) {
    const x = j * 2.113;
    b.cyl(x, 0.384, -14.724, 0.044, 0.811, iron, F.metal);
    b.cyl(x, 0.671, -14.724, 0.047, 0.062, brass, F.metal);
  }
  for (const y of [0.387, 0.791]) b.box(0, y, -14.724, 59.277, 0.063, 0.052, iron, F.metal);
  for (let j = -2; j <= 2; j++) {
    const x = 12.42 * j + 1.32;
    b.cyl(x, 3.231, -14.98, 0.154, 6.52, 0x937e60, F.plaster);
    b.box(x, 6.252, -14.98, 0.084, 0.11, 2.551, dark, F.metal);
    b.box(x, 2.027, -14.842, 0.556, 0.792, 0.283, steel, F.metal);
    for (let i = 0; i < 4; i++) {
      const z = -15.88 + i * 0.57;
      b.cyl(x, 6.392, z, 0.059, 0.159, dark, F.metal);
      if (j < 2) wire(b, [x, 6.438, z], [x + 12.42, 6.438, z], 0.685 + 0.14 * i, 0.019);
    }
  }
  b.finish("榕荫路 · 路面与骑楼");
}

function deliveryBike(b: StudioBuild) {
  const z = -4.964;
  const x = 9.157;
  const ochre = 0xb57534;
  for (const j of [-1, 1]) {
    const ax = x + j * 0.563;
    b.rim(ax, 0.327, z, 0.674, 0.674, 0x252626, F.cloth);
    b.rim(ax, 0.327, z, 0.618, 0.618, steel, F.metal);
    b.cyl(ax, 0.327, z, 0.034, 0.124, steel, F.metal, 0, half);
    for (let i = 0; i < 10; i++) {
      const a = (i * pi) / 10;
      const c = Math.cos(a) * 0.309;
      const s = Math.sin(a) * 0.309;
      b.rod([ax + c, 0.327 + s, z], [ax - c, 0.327 - s, z], 0.003, steel);
    }
    const u = z + 0.049 * j;
    b.rod([x - 0.563, 0.327, u], [x - 0.406, 0.911, u], 0.018, ochre);
    b.rod([x + 0.563, 0.327, u], [x + 0.146, 0.783, u], 0.014, ochre);
    b.rod([x + 0.563, 0.327, u], [x + 0.048, 0.292, u], 0.014, ochre);
    b.rod([x + 0.563, 0.327, u], [x + 0.504, 0.726, z + 0.094 * j], 0.011, steel);
    b.rod([x - 0.421, 1.048, z + j * 0.255], [x - 0.292, 1.038, z + j * 0.256], 0.022, dark);
  }
  b.box(x + 0.481, 0.744, z, 0.441, 0.038, 0.29, 0x62402c, F.wood);
  b.rod([x + 0.045, 0.292, z], [x + 0.166, 0.892, z], 0.024, ochre);
  b.rod([x + 0.045, 0.292, z], [x - 0.439, 0.676, z], 0.033, ochre);
  b.rod([x + 0.119, 0.611, z], [x - 0.432, 0.749, z], 0.018, ochre);
  b.rod([x - 0.452, 0.722, z], [x - 0.421, 1.048, z], 0.026, steel);
  b.rod([x - 0.421, 1.048, z - 0.268], [x - 0.421, 1.048, z + 0.268], 0.016, steel);
  b.rod([x + 0.096, 0.277, z], [x + 0.326, 0.013, z + 0.201], 0.014, dark);
  b.rim(x + 0.045, 0.292, z + 0.077, 0.179, 0.179, steel, F.metal);
  b.ball(x + 0.156, 0.914, z, 0.277, 0.099, 0.191, 0x593728, F.cloth);
  for (const y of [0.774, 0.975]) for (const s of [-1, 1]) {
      b.box(x - 0.641, y, z + s * 0.175, 0.357, 0.018, 0.014, iron, F.metal);
      b.box(x - 0.641 + s * 0.171, y, z, 0.014, 0.018, 0.363, iron, F.metal);
    }
  for (let i = 0; i < 9; i++) {
    for (const s of [-1, 1]) {
      b.box(x - 0.641 + s * 0.171, 0.874, z - 0.171 + i * 0.043, 0.007, 0.203, 0.008, iron, F.metal);
      b.box(x - 0.812 + i * 0.043, 0.874, z + s * 0.175, 0.007, 0.203, 0.008, iron, F.metal);
    }
  }
  b.box(x - 0.641, 0.836, z, 0.301, 0.121, 0.277, 0xae743b, F.cloth);
  b.box(x - 0.641, 0.916, z, 0.291, 0.056, 0.264, 0xd7b989, F.cloth, 0.042);
  b.finish("骑楼 · 送货车");
}

function smallDetails(b: StudioBuild) {
  for (const x of [6.9, -6.9]) {
    const z = -5.227;
    b.cyl(x, 1.84, z, 0.072, 3.68, steel, F.metal);
    for (const y of [0.208, 1.262, 2.817, 3.481]) {
      b.cyl(x, y, z, 0.089, 0.051, dark, F.metal);
      b.box(x, y, z + 0.095, 0.205, 0.044, 0.141, iron, F.metal);
    }
  }
  b.finish("骑楼 · 落水管");
}

export function lane(b: StudioBuild) {
  neighbours(b);
  curb(b);
  smallDetails(b);
  deliveryBike(b);
}

export function trolley(b: StudioBuild) {
  const start = b.scene.children.length;
  const forest = 0x2e6863;
  const body = 0xd2c8ac;
  b.box(0, 0.917, 0, 8.387, 1.097, 2.298, forest, F.metal);
  b.box(0, 1.798, 0, 8.351, 1.138, 2.223, 0x223638, F.glass);
  b.box(0, 2.488, 0, 8.342, 0.237, 2.292, body, F.metal);
  b.box(0.13, 2.719, 0, 4.873, 0.234, 1.72, 0xa0ada4, F.metal);
  for (const side of [-1, 1]) {
    const z = side * 1.139;
    for (const x of [-1.492, 1.464]) {
      b.box(x, 1.406, z * 1.026, 1.063, 2.039, 0.057, 0x1f2726, F.metal);
      for (const j of [-1, 1]) {
        b.box(x + 0.255 * j, 1.421, z * 1.058, 0.464, 1.938, 0.027, 0x4d5551, F.metal);
        b.box(x + 0.255 * j, 1.612, z * 1.079, 0.415, 1.491, 0.022, 0x182c2e, F.glass);
        b.box(x + 0.255 * j, 1.47, z * 1.09, 0.422, 0.037, 0.022, brass, F.metal);
        b.box(x + 0.255 * j, 0.599, z * 1.079, 0.386, 0.168, 0.022, forest, F.metal);
      }
    }
    b.box(0.036, 2.413, z, 8.242, 0.072, 0.033, dark, F.metal);
    for (let j = 0; j < 6; j++) b.box(3.619, 0.564 + j * 0.064, z * 1.018, 0.807, 0.026, 0.042, dark, F.metal);
    b.box(-4.186, 2.379, z * 1.17, 0.076, 0.059, 0.447, iron, F.metal);
    b.box(-4.186, 2.171, z * 1.34, 0.092, 0.43, 0.212, dark, F.metal);
    b.box(-4.216, 0.919, z * 0.761, 0.052, 0.052, 0.265, brass, F.metal);
    b.box(-4.224, 0.484, 0, 0.081, 0.136, 2.237, steel, F.metal);
    b.rod([-4.188, 1.266, side * 0.765], [-4.192, 1.567, side * 0.352], 0.019, dark);
    b.rod([-4.192, 1.374, side * 0.381], [-4.193, 1.923, side * 0.251], 0.022, dark);
    b.box(0, 1.241, z, 8.391, 0.365, 0.036, body, F.metal);
    b.box(0, 0.962, z, 8.391, 0.081, 0.033, brass, F.metal);
    b.box(0, 0.439, z, 8.391, 0.134, 0.032, dark, F.metal);
    for (let i = 0; i < 9; i++) b.box((i - 4) * 0.983, 1.884, z, 0.072, 1.146, 0.036, body, F.metal);
    b.box(0, 2.139, z, 8.364, 0.043, 0.026, steel, F.metal);
    for (const end of [-1, 1]) {
      const x = 2.597 * end;
      b.cyl(x, 0.369, z, 0.521, 0.093, 0x1e2022, F.matte, 0, half);
      b.cyl(x, 0.337, z, 0.455, 0.182, 0x232526, F.matte, 0, half);
      b.cyl(x, 0.337, z + side * 0.101, 0.238, 0.054, steel, F.metal, 0, half);
      b.cyl(x, 0.337, z + side * 0.137, 0.083, 0.064, dark, F.metal, 0, half);
      b.rim(x, 0.337, z + side * 0.118, 0.644, 0.644, 0x292e2f, F.cloth);
      for (let i = 0; i < 8; i++) {
        const angle = i * pi * 0.25;
        b.cyl(
          x + 0.164 * Math.sin(angle),
          0.337 + 0.164 * Math.cos(angle),
          z + side * 0.139,
          0.036,
          0.026,
          dark,
          F.metal,
          0,
          half,
        );
      }
      b.box(4.173 * end, 1.844, side * 1.114, 0.077, 1.288, 0.078, body, F.metal);
      b.box(4.197 * end, 0.793, side * 0.856, 0.037, 0.189, 0.341, end > 0 ? 0xd73514 : 0xffefb4, F.bulb);
    }
  }
  const text = print(592, 92, (c, w, h) => {
    c.fillStyle = "#201e1b";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffb53b";
    c.font = `bold 56px ${hei}`;
    c.textAlign = "center";
    c.fillText("88    开往  榕荫路总站", w / 2, 66, w - 9);
  });
  b.panel(text, 0.0, 2.171, 1.172, 1.826, 0.317, 0);
  const badge = print(432, 81, (c, w, h) => {
    c.fillStyle = "#bdae90";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#26433b";
    c.font = `bold 51px ${hei}`;
    c.textAlign = "center";
    c.fillText("榕  城  公  交", w * 0.5, 61);
  });
  b.panel(badge, 0, 1.241, 1.168, 1.373, 0.262, 0);
  b.panel(text, -4.21, 2.248, 0, 2.047, 0.314, -half);
  b.finish("榕荫路 · 早班车");
  const bus = new T.Group();
  bus.add(...b.scene.children.slice(start));
  b.scene.add(bus);
  return bus;
}
