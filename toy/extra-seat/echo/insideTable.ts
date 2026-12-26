import * as T from "three";
import { box, half, pi, scene } from "./art";
import { seats } from "./echoes";
import { block, clamp, dist, exits } from "./plan";
import type { Play } from "./play";
import {
  arc,
  base,
  footprint,
  lathe,
  oval,
  panel,
  porcelain,
  Prints,
  ring,
  tau,
  type XYZ,
} from "./insideCraft";
import { dinnerSpread } from "./insideDishes";
import { contact } from "./insideShade";
import type { Steam } from "./insideSteam";

const walnut = 0x613225;
const lacquer = 0x8c3727;
const brass = 0xcb904a;
const glaze = 0xefe9d5;
const ink = 0x285267;
const surface = base + 0.85;

function marquetry(sheet: Prints, home: boolean) {
  return sheet.paint(384, 292, (c) => {
    c.fillStyle = home ? "#827b5f" : "#742422";
    c.fillRect(0, 0, 384, 292);
    c.strokeStyle = home ? "#b5a077" : "#c58248";
    c.lineWidth = 2;
    c.strokeRect(9, 9, 366, 274);
    c.strokeRect(16, 16, 352, 260);
    for (let k = 0; k < 4; k++) {
      c.save();
      c.translate(k % 2 ? 366 : 18, k > 1 ? 274 : 18);
      c.scale(k % 2 ? -1 : 1, k > 1 ? -1 : 1);
      c.strokeRect(0, 0, 37, 26);
      c.strokeRect(0, 0, 26, 37);
      c.strokeRect(11, 11, 37, 26);
      c.strokeRect(11, 11, 26, 37);
      c.restore();
    }
    c.translate(192, 146);
    c.globalAlpha = 0.53;
    for (let j = 0; j < 12; j++) {
      c.rotate(tau / 12);
      c.beginPath();
      c.moveTo(0, -111);
      c.bezierCurveTo(53, -89, 10, -61, 0, 0);
      c.bezierCurveTo(-10, -61, -53, -89, 0, -111);
      c.stroke();
    }
  });
}

function seatCard(sheet: Prints, label: string) {
  return sheet.paint(344, 153, (c) => {
    c.fillStyle = "#9d2d1b";
    c.fillRect(0, 0, 344, 153);
    c.strokeStyle = "#d2a769";
    c.lineWidth = 4;
    c.strokeRect(11, 11, 322, 131);
    c.fillStyle = "#f7d59b";
    c.font = "bold 66px KaiTi";
    c.textAlign = "center";
    c.fillText(label, 172, 103);
  });
}
function householdPapers(sheet: Prints) {
  return exits.map((door, j) => sheet.paint(470, 250, (c) => {
      c.fillStyle = ["#e7be84", "#d9d9c7", "#97c4c7"][j];
      c.fillRect(0, 0, 470, 250);
      c.strokeStyle = "#715d4d";
      c.lineWidth = 2;
      c.strokeRect(12, 12, 446, 226);
      c.fillStyle = "#4d3a30";
      c.font = "24px Microsoft YaHei";
      c.fillText(
        ["云岸里 · 售楼处", "城西街道 · 房屋租赁", "D1804 次　成人票"][j],
        31,
        54,
      );
      c.fillRect(15, 68, 441, 2);
      c.font = "bold 39px Microsoft YaHei";
      c.fillText(["认购意向书", "续租一年", "广州南 → 棉川南"][j], 31, 130);
      c.font = "23px Microsoft YaHei";
      c.fillText(
        ["2 栋   18 层   04 户", `地址\u3000${door.place} ${door.unit}`, "03 车    05 A 号"][j],
        31,
        186,
      );
      c.fillText("周宁", 378, 215);
      if (j !== 2) {
        c.strokeStyle = "#a54a2d";
        c.lineWidth = 4;
        c.save();
        c.translate(390, 118);
        c.rotate(-0.31);
        c.beginPath();
        c.arc(0, 0, 46, 0, tau);
        c.stroke();
        c.fillStyle = "#a54a2d";
        c.font = "bold 20px Microsoft YaHei";
        c.fillText(`${door.name}处`, -30, 8);
        c.restore();
      } else {
        for (let i = 0; i < 79; i++) c.fillRect(30 + i * 3.51, 206, 1.37 + Math.cos(i * 7.331), 21);
      }
    }),);
}

function chair(x: number, z: number, a: number, home: boolean) {
  const u = Math.sin(a);
  const v = Math.cos(a);
  const wood = home ? walnut : 0x632723;
  contact(x, base + 0.014, z, 0.978, 0.838, 0.689, a);
  box(x, base + 0.43, z, 0.506, 0.057, 0.466, wood, 2, a);
  // The seat pad has a soft rounded edge. Both faces of the bow and of the
  // back need to hold up as the guest turns around to watch the player.
  oval(
    x,
    base + 0.467,
    z,
    0.519,
    0.094,
    0.487,
    home ? 0x9b7743 : 0x9e2921,
    a,
    0,
    9,
  );
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      box(
        x + 0.202 * s * v + 0.181 * k * u,
        base + 0.213,
        z - 0.202 * s * u + 0.181 * k * v,
        0.046,
        0.421,
        0.044,
        wood,
        2,
        a,
      );
    }
    box(
      x + s * 0.201 * v,
      base + 0.169,
      z - s * 0.201 * u,
      0.031,
      0.032,
      0.366,
      wood,
      2,
      a,
    );
  }
  const back = (q: number, t: number): XYZ => {
    const f = 2 * q - 1;
    const w = (0.207 + 0.041 * t) * f;
    const d = 0.161 + 0.052 * t + 0.023 * (1 - f * f);
    return [
      x + v * w + u * d,
      base + 0.443 + t * (0.646 - 0.079 * f * f),
      z - u * w + v * d,
    ];
  };
  for (const s of [0, 1]) {
    arc([back(s, 0), back(s, 0.48), back(s, 1)], 0.027, wood, 4);
    arc([back(0, s), back(0.5, s), back(1, s)], 0.025, wood, 5);
  }
  if (home) {
    for (let i = 1; i <= 5; i++) {
      const q = i / 6;
      arc([back(q, 0), back(q, 0.39), back(q, 1)], 0.016, wood, 4);
    }
    return;
  }
  panel(lacquer, 8, 3, (q, t) => back(q, t));
  panel(0x9d3024, 8, 3, (q, t) => back(1 - q, t));
  panel(0xcf9055, 10, 2, (q, t) => {
    const [px, y, pz] = back(q, 0.565 + 0.022 * t + 0.09 * Math.abs(q - 0.5));
    return [px + 0.009 * u, y, pz + 0.009 * v];
  });
  panel(0xb0321e, 10, 2, (q, t) => {
    const [px, y, pz] = back(q, 0.472 + 0.092 * t + 0.092 * Math.abs(q - 0.5));
    return [px + 0.011 * u, y, pz + 0.011 * v];
  });
  for (const s of [-1, 1]) {
    oval(
      x + 0.073 * v * s + 0.26 * u,
      base + 0.795,
      z - 0.073 * u * s + 0.26 * v,
      0.16,
      0.078,
      0.056,
      0xd14324,
      a,
      0.271 * s,
      6,
    );
    panel(0xc6311a, 3, 4, (q, t) => {
      const w = s * (0.025 + 0.061 * t) + 0.041 * (0.5 - q);
      const d = 0.254 + 0.016 * Math.sin(t * 8);
      return [
        x + w * v + u * d,
        base + 0.806 - 0.26 * t + 0.027 * Math.abs(2 * q - 1),
        z - w * u + v * d,
      ];
    });
  }
  oval(
    x + 0.278 * u,
    base + 0.79,
    z + 0.278 * v,
    0.065,
    0.061,
    0.049,
    brass,
    a,
    0,
    6,
  );
}

function tableTop(
  x: number,
  z: number,
  r: number,
  count: number,
  color: number,
  home: boolean,
) {
  const extent = r + 0.39;
  block(x - extent, x + extent, z - extent, z + extent, 1.1);
  contact(x, base + 0.013, z, r * 3.824, r * 3.824, 0.872);
  lathe(
    x,
    base,
    z,
    [
      [0.402, 0.001],
      [0.408, 0.069],
      [0.276, 0.122],
      [0.151, 0.213],
      [0.139, 0.59],
      [0.291, 0.703],
      [0.44, 0.761],
    ],
    walnut,
    18,
    2,
  );
  lathe(
    x,
    base,
    z,
    [
      [0, 0.738],
      [r - 0.066, 0.738],
      [r, 0.767],
      [r, 0.839],
      [r - 0.024, 0.85],
      [0, 0.85],
    ],
    color,
    44,
    home ? 2 : 5,
  );
  ring(x, surface - 0.045, z, r, 0.009, home ? walnut : brass, 44);
  if (!home) {
    const cloth = (u: number, v: number, d: number): XYZ => {
      const a = u * tau;
      const drape = ((1 + Math.cos(a * count)) * 0.5) ** 5.61;
      const fold = Math.cos(25 * a + 0.071 * z) + 0.46 * Math.cos(38 * a);
      const band = 0.288 + (1 - drape) * 0.026 * fold + 0.376 * drape;
      const reach =
        r -
        0.094 -
        0.118 * drape +
        (0.106 + 0.106 * drape) * v +
        0.023 * fold * (1 - v);
      return [
        x + Math.sin(a) * (reach + d),
        base + band + (0.779 - band) * v,
        z + Math.cos(a) * (reach + d),
      ];
    };
    panel(0x98231e, 96, 4, (u, v) => cloth(u, v, 0));
    panel(brass, 96, 1, (u, v) => cloth(u, 0.085 + 0.038 * v, 0.004));
  }
}

const mouth = surface + 0.121;
function riceBowl(x: number, z: number, border: number) {
  contact(x, surface + 0.005, z, 0.451, 0.423, 0.819);
  porcelain(
    x,
    surface,
    z,
    [
      [0.078, 0.005, 0xbaab97],
      [0.096, 0.009, 0xd3c6ae],
      [0.157, 0.021, glaze],
      [0.163, 0.028, border],
      [0.161, 0.031, border],
      [0.155, 0.031, glaze],
      [0.092, 0.019, 0xe1d6c8],
      [0, 0.019, 0xb6a895],
    ],
    21,
  );
  contact(x, surface + 0.023, z, 0.187, 0.187, 0.82);
  porcelain(
    x,
    surface,
    z,
    [
      [0.045, 0.018, 0xb6a991],
      [0.046, 0.032, glaze],
      [0.049, 0.035, border],
      [0.055, 0.038, border],
      [0.061, 0.042, glaze],
      [0.089, 0.076, glaze],
      [0.101, 0.112, 0xe6dfce],
      [0.102, 0.116, border],
      [0.103, 0.12, border],
      [0.102, 0.124, glaze],
      [0.096, 0.123, glaze],
      [0.082, 0.079, 0xddd1bf],
      [0.059, 0.052, 0xc3b59b],
      [0, 0.047, 0xab9b82],
    ],
    19,
  );
}
function teacup(x: number, z: number, border: number) {
  contact(x, surface + 0.005, z, 0.21, 0.189, 0.732);
  porcelain(
    x,
    surface,
    z,
    [
      [0.026, 0.003, 0xb6a990],
      [0.035, 0.014, glaze],
      [0.046, 0.056, glaze],
      [0.048, 0.073, glaze],
      [0.049, 0.076, border],
      [0.049, 0.08, border],
      [0.048, 0.084, glaze],
      [0.043, 0.083, glaze],
      [0.041, 0.069, 0xc9b798],
    ],
    14,
  );
  footprint(x, surface + 0.072, z, 0.086, 0.086, 0x693414);
  footprint(
    x + 0.009,
    surface + 0.0723,
    z - 0.033,
    0.029,
    0.0029,
    0xc78a53,
    -0.238,
  );
}
function napkin(x: number, z: number, a: number) {
  const u = Math.sin(a);
  const v = Math.cos(a);
  const pleat = (f: number, t: number): XYZ => {
    const w = (f - 0.5) * (0.052 + 0.125 * t);
    const d = 0.052 * t * t + 0.016 * Math.cos(f * 25.13);
    return [
      x + w * v + d * u,
      surface + 0.005 + 0.17 * t + 0.085 * t * Math.cos(pi * (f - 0.5)),
      z - w * u + d * v,
    ];
  };
  panel((f) => (Math.cos(f * 25.13) > 0 ? 0xf3cca3 : 0xae7452), 8, 3, pleat);
  panel(
    (f) => (Math.cos(f * 25.13) > 0 ? 0xb9886a : 0xeed6ae),
    8,
    3,
    (f, t) => pleat(1 - f, t),
  );
  box(x, surface + 0.037, z, 0.089, 0.048, 0.047, 0x992b1b, 5, a);
  box(
    x + 0.026 * u,
    surface + 0.038,
    z + 0.026 * v,
    0.042,
    0.005,
    0.003,
    brass,
    5,
    a,
  );
}

function setting(
  x: number,
  z: number,
  a: number,
  home: boolean,
  index: number,
  sheet: Prints,
  mat: number,
) {
  const u = Math.sin(a);
  const v = Math.cos(a);
  const trim = home ? ink : brass;
  sheet.add(
    mat,
    x,
    surface + 0.003,
    z,
    0.551,
    0.392,
    a,
    home ? 0xbaa884 : 0xe59b69,
    -half,
  );
  riceBowl(x, z, trim);
  teacup(x - 0.201 * v - 0.135 * u, z + 0.201 * u - 0.135 * v, trim);
  const sticks = home ? [0x9f6036, 0x295555, 0xaa3325][index] : walnut;
  box(
    x + 0.221 * v - 0.078 * u,
    surface + 0.014,
    z - 0.221 * u - 0.078 * v,
    0.099,
    0.019,
    0.032,
    glaze,
    5,
    a,
  );
  for (const d of [0.209, 0.236]) {
    const px = x + v * d;
    const pz = z - u * d;
    box(px, surface + 0.022, pz, 0.011, 0.011, 0.295, sticks, 5, a);
    box(
      px + 0.115 * u,
      surface + 0.023,
      pz + 0.115 * v,
      0.013,
      0.013,
      0.018,
      brass,
      5,
      a,
    );
  }
  if (!home) napkin(x - 0.208 * v + 0.061 * u, z + 0.208 * u + 0.061 * v, a);
}

function riceGrains() {
  const geometry = new T.SphereGeometry(0.097, 14, 8);
  geometry.scale(1, 0.412, 1);
  const pos = geometry.getAttribute("position");
  const lit = [];
  for (let i = 0; i < pos.count; i++) {
    const k = 0.951 + 0.05 * Math.cos(i * 4.137);
    const light = 0.49 + (0.36 * pos.getY(i)) / 0.041;
    lit.push(k * light, 0.793 * k * light, 0.538 * k * light);
  }
  geometry.setAttribute("color", new T.Float32BufferAttribute(lit, 3));
  const mesh = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({ vertexColors: true }),
    seats.length,
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
}

export function tableService(steam: Steam) {
  const sheet = new Prints(3, 3, 344, 224);
  const mat = [marquetry(sheet, false), marquetry(sheet, true)];
  const nameplates = ["同事席", "亲友席", "家长席"].map((line) => seatCard(sheet, line),);
  const letters = householdPapers(sheet);
  const marks: number[] = [];
  const bowls: {
    x: number;
    z: number;
    steam: number;
    since: number;
    here: boolean;
  }[] = [];
  function table(x: number, z: number, r: number, count: number, c: number) {
    const home = count === 3;
    tableTop(x, z, r, count, c, home);
    const middle = r * 0.593;
    lathe(
      x,
      surface,
      z,
      [
        [middle - 0.142, 0],
        [middle - 0.121, 0.038],
        [middle, 0.044],
        [middle, 0.061],
        [middle - 0.013, 0.067],
        [0, 0.067],
      ],
      home ? 0xb5895b : 0x7d4a36,
      36,
      home ? 2 : 5,
    );
    ring(x, surface + 0.052, z, middle, 0.008, home ? walnut : brass, 32);
    dinnerSpread(x, surface + 0.067, z, home, steam);
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count;
      const u = Math.sin(a);
      const v = Math.cos(a);
      const cx = x + (r + 0.29) * u;
      const cz = z + (r + 0.29) * v;
      chair(cx, cz, a, home);
      const px = x + (r - 0.246) * u;
      const pz = z + (r - 0.246) * v;
      const route = i === 0 ? 1 : i === 1 ? 2 : 0;
      setting(px, pz, a, home, route, sheet, mat[Number(home)]);
      if (home) {
        const dx = px - 0.399 * v - 0.082 * u;
        const dz = pz + 0.399 * u - 0.082 * v;
        const yaw = a - 0.124;
        box(dx, surface + 0.004, dz, 0.271, 0.008, 0.148, 0xb2956c, 5, yaw);
        marks[route] = sheet.add(
          letters[route],
          dx,
          surface + 0.009,
          dz,
          0.265,
          0.145,
          yaw,
          0xc6a983,
          -half,
        );
        continue;
      }
      const seat = seats.findIndex(
        (q) => Math.hypot(q.x - cx, q.z - cz) < 0.012,
      );
      if (seat < 0) continue;
      // Only a real place setting is filled. The guest can first appear
      // behind the player while the corresponding bowl is still visible.
      bowls[seat] = {
        x: px,
        z: pz,
        steam: steam.add(px, mouth + 0.018, pz, 0.281, false),
        since: -1,
        here: false,
      };
      const dx = px + 0.386 * v - 0.118 * u;
      const dz = pz - 0.386 * u - 0.118 * v;
      box(
        dx,
        surface + 0.055,
        dz,
        0.237,
        0.099,
        0.025,
        0x832516,
        5,
        a,
        0,
        -0.198,
      );
      sheet.add(
        nameplates[seats[seat].pad],
        dx + 0.016 * u,
        surface + 0.057,
        dz + 0.016 * v,
        0.224,
        0.093,
        a,
        0xe8be8e,
        -0.198,
      );
    }
  }
  function finish() {
    sheet.mount();
    const rice = riceGrains();
    rice.visible = false;
    const matrix = new T.Matrix4();
    let ready = false;
    return (p: Play) => {
      if (p.z < 109) return;
      let filled = 0;
      let dirty = false;
      bowls.forEach((bowl, i) => {
        const on = p.echoes.guests[i].here;
        if (on) filled++;
        if (on !== bowl.here) {
          bowl.since = on ? p.clock : -1;
          bowl.here = on;
        } else if (ready && (!on || bowl.since === -1)) return;
        const progress = on ? clamp((p.clock - bowl.since) / 0.614) : 0;
        if (progress === 1) bowl.since = -1;
        const k = progress * progress * (3 - 2 * progress);
        steam.set(bowl.steam, k);
        rice.setMatrixAt(
          i,
          matrix
            .makeScale(k, k, k)
            .setPosition(bowl.x, mouth - 0.037 + 0.032 * k, bowl.z),
        );
        dirty = true;
      });
      ready = true;
      if (dirty) rice.instanceMatrix.needsUpdate = true;
      rice.visible = !!filled && p.z < 171;
      if (p.region === 7) marks.forEach((plate, j) => {
          const proximity = clamp(1 - dist(p, exits[j]) / 7.638);
          const active = p.echoes.doors[j] > 0 ? 1 : proximity;
          sheet.intensity(
            plate,
            0.773 + active * (0.956 + 0.149 * Math.cos(p.clock * 3.59)),
          );
        });
    };
  }
  return { table, finish };
}
