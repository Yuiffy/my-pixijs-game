import * as T from "three";
import { StudioBuild, F, pi, half, tau, print, type XYZ } from "./studioBuild";

export const tables = [-4.6, 0, 4.6];
export const walnut = 0x824324;
export const brass = 0xbc8d48;
export const dark = 0x34211d;
export const green = 0x254e43;

// The marble tops are near eye level when the player sits. Lathe the inset
// and rolled lip with enough sections to preserve a round silhouette.
function turned(b: StudioBuild, z: number, points: number[][], color: number, finish: F) {
  const shape = new T.LatheGeometry(
    points.map(([x, y]) => new T.Vector2(x, y)),
    72,
  );
  const rims = new T.InstancedMesh(shape, b.surfaces, 3);
  const tint = new T.Color(color);
  tables.forEach((x, i) => {
    rims.setColorAt(i, tint);
    rims.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0, z));
  });
  shape.setAttribute("finish", new T.InstancedBufferAttribute(new Float32Array(3).fill(finish), 1));
  b.scene.add(rims);
}

function pedestal(b: StudioBuild, x: number) {
  const iron = 0x282726;
  const z = 1.57;
  for (const [y, r, h] of [
    [0.127, 0.109, 0.139],
    [0.347, 0.059, 0.406],
    [0.62, 0.085, 0.132],
  ]) {
    b.cyl(x, y, z, r, h, iron, F.metal);
    for (const dir of [-1, 1]) b.cyl(x, y + dir * h * 0.44, z, r * 1.09, 0.011, brass, F.metal);
  }
  b.ball(x, 0.214, z, 0.206, 0.138, 0.206, iron, F.metal);
  b.ball(x, 0.539, z, 0.16, 0.085, 0.16, iron, F.metal);
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
      const toe: XYZ = [x + s * 0.247, 0.042, z + t * 0.247];
      b.rod([x, 0.186, z], [x + s * 0.202, 0.087, z + t * 0.202], 0.033, iron);
      b.rod([x + s * 0.202, 0.087, z + t * 0.202], toe, 0.033, iron);
      b.cyl(toe[0], 0.023, toe[2], 0.044, 0.045, iron, F.metal);
      b.cyl(toe[0], 0.037, toe[2], 0.045, 0.009, brass, F.metal);
      b.rod([x, 0.527, z], [x + 0.209 * s, 0.675, z + 0.209 * t], 0.019, iron);
    }
}

function bentwood(b: StudioBuild, x: number) {
  const z = 2.43;
  const stain = 0x6c341d;
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
      const top: XYZ = [x + s * 0.158, 0.407, z + t * 0.166];
      const bottom: XYZ = [x + s * 0.198, 0.041, z + t * 0.202];
      b.rod(bottom, top, 0.019, stain, F.wood);
      b.cyl(bottom[0], 0.025, bottom[2], 0.019, 0.05, brass, F.metal);
      b.ball(top[0], 0.372, top[2], 0.056, 0.083, 0.056, stain, F.wood);
    }
  b.rim(x, 0.183, z, 0.547, 0.548, stain, F.wood, 0, half);
  for (const s of [-1, 1]) {
    b.rod([x + 0.161 * s, 0.372, z + 0.153], [x + 0.199 * s, 0.872, z + 0.211], 0.021, stain, F.wood);
    b.cyl(x + s * 0.179, 0.603, z + 0.179, 0.021, 0.018, brass, F.metal);
  }
  let prev: XYZ | undefined;
  for (let i = 0; i <= 22; i++) {
    const angle = (pi * i) / 22;
    const q: XYZ = [
      x + 0.2 * Math.cos(angle),
      0.861 + 0.118 * Math.sin(angle),
      z + 0.207 + 0.038 * Math.sin(angle),
    ];
    if (prev) b.rod(prev, q, 0.021, stain, F.wood);
    prev = q;
  }
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.039;
    const h = 0.925 - 0.068 * (j / 4) ** 2;
    b.rod([x + a * 0.75, 0.454, z + 0.205], [x + a, h, z + 0.219], 0.008, 0x995931, F.wood);
  }
  b.box(x, 0.866, z + 0.218, 0.379, 0.097, 0.038, walnut, F.wood, 0, 0.089);
  b.box(x, 0.87, z + 0.238, 0.364, 0.01, 0.006, brass, F.metal);
  b.box(x, 0.561, z + 0.202, 0.361, 0.036, 0.032, stain, F.wood);
}

function numberCard(b: StudioBuild, x: number, index: number) {
  const card = print(324, 203, (c, w, h) => {
    c.fillStyle = "#ebdfc1";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b2773e";
    c.lineWidth = 4;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = "#204639";
    c.textAlign = "center";
    c.font = "bold 118px Georgia, serif";
    c.fillText(`0${index + 1}`, w / 2, 122);
    c.font = "30px KaiTi, serif";
    c.fillText("山 茶 冰 室", w / 2, 172);
    c.fillStyle = "#be473a";
    for (const u of [46, 278]) for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5;
        c.beginPath();
        c.ellipse(u + Math.sin(a) * 11, 93 + Math.cos(a) * 11, 8, 10, -a, 0, tau);
        c.fill();
      }
  });
  const yaw = 1.1;
  const z = 1.57;
  b.cyl(x, 0.753, z, 0.059, 0.012, brass, F.metal);
  b.cyl(x, 0.783, z, 0.006, 0.052, brass, F.metal);
  b.box(x, 0.862, z, 0.17, 0.104, 0.012, brass, F.metal, yaw);
  for (const dir of [1, -1]) {
    b.panel(
      card,
      x + Math.sin(yaw) * dir * 0.0067,
      0.862,
      z + Math.cos(yaw) * dir * 0.0067,
      0.165,
      0.099,
      yaw + (dir === 1 ? 0 : pi),
      0xf6e2be,
    );
  }
  // Two paper sachets, one already opened, held by an old brass clip.
  for (const s of [-1, 1]) {
    const dx = x + 0.066 + s * 0.03;
    b.box(dx, 0.7489, z + 0.072, 0.048, 0.003, 0.081, s < 0 ? 0xf4deae : 0xc58443, F.cloth, yaw - 0.29);
    b.box(
      dx + 0.005,
      0.7507,
      z + 0.076,
      0.042,
      0.001,
      0.013,
      s < 0 ? 0xc84e27 : 0x305148,
      F.cloth,
      yaw - 0.29,
    );
  }
}

export function coffeeTables(b: StudioBuild) {
  turned(
    b,
    1.57,
    [
      [0.001, 0.674],
      [0.554, 0.674],
      [0.576, 0.68],
      [0.584, 0.696],
      [0.63, 0.7],
      [0.64, 0.71],
      [0.64, 0.733],
      [0.636, 0.741],
      [0.628, 0.744],
      [0.616, 0.744],
      [0.616, 0.727],
    ],
    walnut,
    F.wood,
  );
  turned(
    b,
    1.57,
    [
      [0.637, 0.715],
      [0.642, 0.716],
      [0.642, 0.722],
      [0.638, 0.724],
    ],
    brass,
    F.metal,
  );
  turned(
    b,
    1.57,
    [
      [0.618, 0.725],
      [0.623, 0.738],
      [0.621, 0.743],
      [0.615, 0.747],
      [0.001, 0.747],
    ],
    0xe7d8b8,
    F.red,
  );
  turned(
    b,
    2.43,
    [
      [0.001, 0.382],
      [0.212, 0.382],
      [0.243, 0.39],
      [0.247, 0.414],
      [0.242, 0.426],
      [0.216, 0.43],
      [0.216, 0.406],
    ],
    walnut,
    F.wood,
  );
  turned(
    b,
    2.43,
    [
      [0.214, 0.403],
      [0.221, 0.422],
      [0.208, 0.434],
      [0.001, 0.435],
    ],
    0xad8151,
    F.brick,
  );
  tables.forEach((x, i) => {
    pedestal(b, x);
    bentwood(b, x);
    numberCard(b, x - 0.459, i);
  });
}
