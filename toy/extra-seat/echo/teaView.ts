import * as T from "three";
import { half, paint, pi, plane, realtime, vec } from "./art";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { bill } from "./laneShopCards";
import { supperPoint } from "./underOneUmbrella";
import { ramp } from "./walker";
import { coatSleeve, tappingFingers } from "./teaHands";
import type { Play } from "./play";
import { ownResources } from "./firstFrame";

import { skylineTexture } from "./streamedPicture";

const glaze = 0xfff6dc;
const teal = 0x20565e;
const ochre = 0xdba64d;
const surface = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
const done = (k: Furnishing) => new T.Mesh(k.finish(), surface);

// Give a physical scale to the order slip and the two bowls. The room
// outside the window is deliberately soft through the condensation.
function windowPane(shop: T.Group) {
  const glass = skylineTexture("rain-glass.webp", "tea");
  glass.repeat.x = 0.61;
  glass.offset.x = 0.37;
  plane(
    new T.MeshBasicMaterial({ map: glass, color: 0xffdfbb }),
    11.793,
    1.695,
    39.588,
    1.924,
    1.467,
    -half,
    0,
    0,
    shop,
  );
  const k = furnishing(1.16);
  const wood = 0x884730;
  for (const h of [0.946, 2.441]) {
    k.cuboid(11.742, h, 39.588, 0.172, 0.063, 2.116, wood);
    k.cuboid(11.655, h + 0.012, 39.588, 0.019, 0.023, 2.113, 0xe3b264);
  }
  for (const z of [38.589, 39.051, 40.212, 40.58]) k.cuboid(11.741, 1.694, z, 0.088, 1.457, 0.046, wood);
  k.cuboid(11.738, 2.165, 39.588, 0.089, 0.034, 2.073, wood);
  k.cuboid(11.583, 0.972, 39.587, 0.21, 0.044, 2.105, 0x783e2a);
  for (const z of [38.811, 40.24]) {
    k.vessel(
      11.593,
      0.994,
      z,
      [
        [0.047, 0],
        [0.06, 0.018],
        [0.069, 0.15],
        [0.077, 0.158],
        [0.075, 0.173],
        [0.071, 0.176],
      ],
      glaze,
    );
    k.disk(11.593, 1.174, z, 0.069, 0.005, 0x312419);
    for (let i = 0; i < 19; i++) {
      const a = 2.39996 * i;
      const x = 11.593 + 0.076 * Math.cos(a);
      const dz = z + 0.105 * Math.sin(a);
      const y = 1.24 + 0.126 * Math.sin(i * 3.4) ** 2;
      k.filament(
        [
          [11.59, 1.131, z],
          [x, 1.209, dz],
          [x, y, dz],
        ],
        0.0037,
        0x576439,
        4,
      );
      k.shape(x, y, dz, 0.042, 0.121, 0.018, [0x829747, 0x647b36, 0x51683a][i % 3], a, 0.79, 0.62, 7);
    }
  }
  shop.add(done(k));
  const paper = paint(360, 104, (c) => {
    c.fillStyle = "#ad3023";
    c.fillRect(0, 0, 360, 104);
    c.strokeStyle = "#ebba63";
    c.lineWidth = 3;
    c.strokeRect(5, 5, 350, 94);
    c.fillStyle = "#ffdda8";
    c.textAlign = "center";
    c.font = "bold 62px KaiTi";
    c.fillText("开 年 大 吉", 180, 74);
  });
  plane(new T.MeshBasicMaterial({ map: paper }), 11.718, 2.31, 39.657, 0.656, 0.183, -half, 0, 0, shop);
  // Dark shapes behind wet glass. Through the late steam there should be
  // just enough information to pick out the same phone from the stairs.
  const shapes = paint(830, 680, (c) => {
    c.clearRect(0, 0, 830, 680);
    c.filter = "blur(7px)";
    for (const [u, v, size] of [
      [180, 290, 0.81],
      [622, 295, 0.9],
      [506, 238, 1.13],
    ]) {
      c.save();
      c.translate(u, v);
      c.scale(size, size);
      c.fillStyle = "#100f13";
      for (const [x, y, w, h] of [
        [0, 0, 56, 74],
        [0, 80, 34, 52],
        [0, 218, 118, 128],
        [0, 337, 94, 149],
      ]) {
        c.beginPath();
        c.ellipse(x, y, w, h, 0, 0, 2 * pi);
        c.fill();
      }
      c.strokeStyle = "#100f13";
      c.lineWidth = 51;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-86, 222);
      c.lineTo(-113, 288);
      c.lineTo(-104, -18);
      c.stroke();
      c.fillRect(-125, -60, 47, 84);
      c.fillStyle = "#ffb377";
      c.fillRect(-112, -52, 12, 11);
      c.restore();
    }
    c.filter = "none";
    for (let i = 1; i < 133; i++) c.clearRect((i * 191) % 830, (i * 377) % 630, 1, 71);
  });
  const ink = new T.MeshBasicMaterial({ transparent: true, map: shapes, depthWrite: false, opacity: 0 });
  const people = plane(ink, 11.786, 1.682, 39.588, 1.89, 1.438, -half, 0, 0, shop);
  return (q: number, t: number) => {
    people.visible = q > 0;
    ink.opacity = q * 0.93;
    people.position.z = 39.588 - 0.096 * q;
    people.scale.setScalar(0.917 + 0.083 * q);
    const glint = 0.035 * Math.sin(t * 9.7);
    ink.color.setScalar(0.67 + glint);
  };
}

function tabletop(g: T.Group) {
  const top = paint(1024, 1024, (c, w, h) => {
    c.fillStyle = "#8f482e";
    c.fillRect(0, 0, w, h);
    let seed = 1387;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let j = 0; j < 2950; j++) {
      c.strokeStyle = rand() > 0.55 ? "#542b1b22" : "#f2b56d1a";
      c.lineWidth = rand() * 1.16;
      const x = rand() * w;
      const y = rand() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + 4, y + 21, x - 2, y + 72, x + 1.8, y + rand() * 396);
      c.stroke();
    }
    const a = c.createRadialGradient(512, 510, 212, 512, 510, 544);
    a.addColorStop(0, "#ffc18543");
    a.addColorStop(0.83, "#481d101a");
    a.addColorStop(1, "#160f09c4");
    c.fillStyle = a;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      c.strokeStyle = "#f7cc9450";
      c.lineWidth = rand() * 2;
      c.beginPath();
      c.arc(rand() * w, rand() * h, 46, rand() * pi, 3.27 + rand() * 2);
      c.stroke();
    }
    for (const [x, z, r] of [
      [0.385, 0, 0.211],
      [-0.385, 0, 0.211],
      [0, 0.02, 0.178],
      [0.415, -0.273, 0.068],
    ]) {
      const u = w * (0.5 + x / 1.236);
      const v = h * (0.5 + z / 1.236);
      const size = (w * r) / 1.236;
      const s = c.createRadialGradient(u, v, 0.03 * size, u, v, size);
      s.addColorStop(0, "#260f05ee");
      s.addColorStop(0.5, "#220d057a");
      s.addColorStop(1, "#230c0600");
      c.fillStyle = s;
      c.fillRect(u - size, v - size, size * 2, size * 2);
    }
  });
  const laminate = new T.Mesh(new T.CircleGeometry(0.618, 72), new T.MeshBasicMaterial({ map: top }));
  laminate.rotation.x = -half;
  g.add(laminate);
}

function wontons(g: T.Group) {
  const k = furnishing(1.43);
  for (const s of [-1, 1]) {
    const x = s * 0.378;
    k.vessel(
      x,
      0,
      0,
      [
        [0.047, 0.001],
        [0.058, 0.003],
        [0.059, 0.013],
        [0.085, 0.025],
        [0.114, 0.057],
        [0.131, 0.122],
        [0.133, 0.127],
        [0.125, 0.128],
        [0.116, 0.099],
        [0.098, 0.039],
        [0.051, 0.018],
        [0.001, 0.015],
      ],
      glaze,
      36,
    );
    k.disk(x, 0.105, 0, 0.12, 0.005, 0xa75722, 40);
    for (const [h, r] of [
      [0.117, 0.13],
      [0.124, 0.132],
      [0.061, 0.116],
    ]) k.circlet(x, h, 0, r, 0.0026, teal, half, 0, 32);
    for (let i = 0; i < 22; i++) {
      const a = (2 * pi * i) / 22;
      k.shape(
        x + 0.125 * Math.sin(a),
        0.093,
        0.125 * Math.cos(a),
        0.023,
        0.012,
        0.004,
        teal,
        a,
        0.26,
        pi / 4,
        8,
      );
    }
    for (let j = 0; j < 28; j++) {
      const path = Array.from({ length: 10 }, (_, i) => {
        const t = i / 9;
        const a = 3.39 * j + 3.41 * t;
        const r = 0.015 + 0.07 * (0.57 + 0.43 * Math.sin(j + 5.9 * t));
        return [x + r * Math.cos(a), 0.108 + 0.009 * Math.sin(a * 3 + j), r * Math.sin(a)];
      });
      k.filament(path, 0.00163, 0xffce6f, 13);
    }
    for (let j = 0; j < 4; j++) {
      const a = j * 1.61 + 0.09 * s;
      const q = x + 0.063 * Math.sin(a);
      const z = 0.064 * Math.cos(a);
      k.shape(q, 0.12, z, 0.061, 0.045, 0.046, 0xf3ca88, a, 0, 0.25);
      for (let i = 0; i < 5; i++) k.shape(
          q + 0.015 * Math.cos(i * 1.26),
          0.138,
          z + 0.017 * Math.sin(i * 1.26),
          0.034,
          0.016,
          0.022,
          0xffdf98,
          i * 1.26,
          0.87,
          0.41,
          7,
        );
    }
    for (let i = 0; i < 3; i++) {
      k.shape(x + 0.041 * s, 0.123, -0.074 + i * 0.012, 0.084, 0.021, 0.033, 0x668036, 0.43, 0.1, -0.45);
      k.shape(x + 0.008 * s, 0.112, -0.062 + i * 0.012, 0.077, 0.013, 0.013, 0xb4bd58, 0.43, 0.2, -0.35);
    }
    for (const q of [0, 0.023]) {
      k.filament(
        [
          [x - 0.153, 0.137, 0.005 + q],
          [x, 0.14, 0.052 + q],
          [x + 0.159, 0.139, 0.087 + q],
        ],
        0.0053,
        0x773519,
        4,
      );
      k.filament(
        [
          [x + 0.102 * s, 0.139, 0.052 + q + 0.022 * s],
          [x + 0.119 * s, 0.139, 0.052 + q + 0.027 * s],
        ],
        0.0055,
        0xe4b866,
        3,
      );
    }
    const dip = s < 0 ? x : 0.262;
    k.vessel(
      dip,
      0,
      -0.194,
      [
        [0.019, 0.002],
        [0.047, 0.01],
        [0.054, 0.024],
        [0.055, 0.03],
        [0.051, 0.03],
        [0.045, 0.015],
        [0.02, 0.01],
      ],
      glaze,
    );
    k.disk(dip, 0.018, -0.194, 0.045, 0.002, 0x732314, 20);
    for (let i = 0; i < 12; i++) k.shape(
        dip + 0.029 * Math.cos(i * 3.67),
        0.02,
        -0.194 + 0.031 * Math.sin(i * 2.68),
        0.007,
        0.004,
        0.005,
        0xea7639,
        0,
        0,
        0,
        6,
      );
  }
  // Pickled daikon and crisp peanut relish for two, on a shallow plate.
  k.vessel(
    0.0,
    0.0,
    0.0,
    [
      [0.08, 0.001],
      [0.1, 0.012],
      [0.145, 0.037],
      [0.147, 0.041],
      [0.116, 0.036],
      [0.08, 0.024],
      [0.01, 0.024],
    ],
    glaze,
    32,
  );
  k.disk(0, 0.027, 0, 0.098, 0.007, 0xa56531, 26);
  k.circlet(0, 0.039, 0, 0.141, 0.0029, teal, half, 0, 30);
  for (let i = 0; i < 28; i++) {
    const a = 2.39996 * i;
    const r = Math.sqrt(i) * 0.019;
    k.shape(
      Math.sin(a) * r,
      0.071 - 0.21 * r,
      Math.cos(a) * r,
      0.046,
      0.034,
      0.027,
      [0xf6bd5c, 0xe0ab51, 0xe47c3d, 0x7c9640][i % 4],
      a,
      0.17 * i,
      0.48 * a,
      7,
    );
  }
  g.add(done(k));
}

function cup() {
  const k = furnishing(1.52);
  k.vessel(
    0,
    0,
    0,
    [
      [0, 0],
      [0.027, 0],
      [0.028, 0.009],
      [0.04, 0.026],
      [0.052, 0.081],
      [0.05, 0.085],
      [0.047, 0.084],
      [0.039, 0.044],
      [0.024, 0.012],
      [0, 0.012],
    ],
    glaze,
    26,
  );
  k.circlet(0, 0.077, 0, 0.051, 0.0025, teal, half, 0, 28);
  k.circlet(0, 0.069, 0, 0.049, 0.0015, teal, half, 0, 28);
  for (let j = 0; j < 11; j++) {
    const a = (j * 2 * pi) / 11;
    k.shape(
      0.045 * Math.sin(a),
      0.052,
      0.045 * Math.cos(a),
      0.013,
      0.019,
      0.003,
      0x367471,
      a,
      0.33,
      0.58,
      6,
    );
  }
  return done(k);
}
function pot() {
  const k = furnishing(1.42);
  k.vessel(
    0,
    0,
    0,
    [
      [0, 0.001],
      [0.062, 0.001],
      [0.065, 0.017],
      [0.094, 0.039],
      [0.1, 0.094],
      [0.091, 0.123],
      [0.057, 0.157],
      [0.056, 0.178],
      [0.001, 0.178],
    ],
    glaze,
    32,
  );
  for (const h of [0.048, 0.116, 0.162]) k.circlet(0, h, 0, h > 0.13 ? 0.058 : 0.097, 0.003, teal, half, 0, 32);
  k.filament(
    [
      [-0.056, 0.052, 0],
      [-0.115, 0.071, 0],
      [-0.135, 0.131, 0],
      [-0.173, 0.157, 0],
    ],
    0.019,
    glaze,
    14,
  );
  k.circlet(-0.173, 0.157, 0, 0.018, 0.0029, teal, 0.0, half, 18);
  k.filament(
    [
      [0.072, 0.124, 0],
      [0.132, 0.15, 0],
      [0.156, 0.104, 0],
      [0.13, 0.052, 0],
      [0.083, 0.046, 0],
    ],
    0.012,
    glaze,
    18,
  );
  k.shape(0, 0.176, 0, 0.118, 0.037, 0.118, teal);
  k.shape(0, 0.201, 0, 0.031, 0.025, 0.031, glaze);
  k.circlet(0, 0.17, 0, 0.058, 0.004, ochre);
  for (const s of [-1, 1]) {
    k.filament(
      [
        [-0.056, 0.058, 0.082 * s],
        [-0.016, 0.072, 0.103 * s],
        [0.051, 0.099, 0.084 * s],
      ],
      0.0021,
      teal,
    );
    for (let i = 0; i < 7; i++) {
      k.shape(
        (i - 3) * 0.012,
        0.082 + (i - 3) * 0.006 + 0.009 * (i % 2),
        s * (0.101 - 0.0012 * (i - 3) ** 2),
        0.013,
        0.021,
        0.004,
        teal,
        0.33,
        0.0,
        i % 2 ? 0.79 : -0.44,
        7,
      );
    }
  }
  return done(k);
}

function grip() {
  const k = furnishing(1.48);
  k.shape(0.036, 0, 0, 0.094, 0.097, 0.064, 0xe5a682, 0, 0, -0.14, 14);
  k.shape(0.074, -0.007, 0, 0.093, 0.068, 0.057, 0xeaac86, 0, 0, 0, 14);
  for (let i = 0; i < 4; i++) {
    const y = 0.029 - i * 0.018;
    const w = i === 3 ? 0.0079 : 0.0094;
    const a = i * 0.04;
    k.filament(
      [
        [0.043, y, 0.014],
        [0.012, y, 0.031],
        [0.001 - a * 0.02, y, 0.032],
        [-0.014, y, 0.022],
        [-0.019, y, 0.001],
        [-0.011, y, -0.009],
      ],
      w,
      0xeab08e,
      14,
    );
    k.shape(-0.018, y, 0.012, w * 1.2, w * 1.77, w * 1.97, 0xf1b495, 0.13);
  }
  k.filament(
    [
      [0.059, -0.014, -0.017],
      [0.031, 0.03, -0.03],
      [0.012, 0.05, -0.013],
      [-0.01, 0.05, -0.005],
    ],
    0.013,
    0xefb291,
    10,
  );
  k.shape(-0.011, 0.05, -0.004, 0.021, 0.022, 0.024, 0xf7c39e);
  k.shape(-0.012, 0.058, 0.0, 0.014, 0.008, 0.016, 0xffdccd);
  k.shape(0.13, -0.008, 0.003, 0.127, 0.093, 0.094, 0x464d45, 0.01);

  return done(k);
}

function backStool() {
  const k = furnishing(0.92);
  k.cuboid(0, 0.449, 0, 0.366, 0.048, 0.364, 0xcb3324, 0.009);
  k.cuboid(0, 0.416, 0, 0.34, 0.058, 0.34, 0x8a2319, 0.012);
  for (const side of [-1, 1]) for (const a of [-1, 1]) {
      k.filament(
        [
          [0.148 * side, 0.426, 0.148 * a],
          [0.159 * side, 0.205, 0.159 * a],
          [0.177 * side, 0.021, 0.177 * a],
        ],
        0.025,
        0xae291e,
        3,
      );
      k.cuboid(0.156 * side, 0.294, 0, 0.025, 0.271, 0.281, 0x9a301e);
    }
  return done(k);
}

export function teaView(shop: T.Group) {
  const visitors = windowPane(shop);
  const group = new T.Group();
  shop.add(group);
  group.position.set(supperPoint.x, 0.798, supperPoint.z);
  tabletop(group);
  wontons(group);
  const k = furnishing(1.28);
  for (const q of [0, 0.02]) {
    k.filament(
      [
        [-0.258, 0.012, -0.467 + q],
        [-0.136, 0.013, -0.455 + q],
        [0.006, 0.013, -0.449 + q],
      ],
      0.0058,
      0xa9682a,
      5,
    );
  }
  const sticks = done(k);
  const potBody = pot();
  const ink = paint(128, 128, (c) => {
    const falloff = c.createRadialGradient(64, 64, 5, 64, 64, 63);
    falloff.addColorStop(0, "#291007f9");
    falloff.addColorStop(0.54, "#240c04a0");
    falloff.addColorStop(1, "#2e100700");
    c.fillStyle = falloff;
    c.fillRect(0, 0, 128, 128);
  });
  const shadow = (diameter: number) => plane(
      new T.MeshBasicMaterial({ map: ink, transparent: true, depthWrite: false }),
      0,
      0.002,
      0,
      diameter,
      diameter,
      0,
      0,
      -half,
      group,
    );
  const potShade = shadow(0.279);
  const thirdShade = shadow(0.121);
  const teaShade = shadow(0.124);
  const third = cup();
  const lin = cup();
  const player = cup();
  const amber = new T.MeshBasicMaterial({ color: 0x93511d });
  const liquid = new T.Mesh(new T.CylinderGeometry(0.045, 0.042, 0.003, 32), amber);
  const empty = liquid.clone();
  const dark = liquid.clone();
  dark.material = new T.MeshBasicMaterial({ color: 0x640806 });
  player.add(liquid);
  liquid.position.y = 0.073;
  lin.add(empty);
  third.add(dark);
  const arm = grip();
  const grab = grip();
  // The sleeve runs from the animated wrist to a point below the eye,
  // remaining connected even when a player turns mid-gesture.
  const sleeve = coatSleeve();
  const knuckles = tappingFingers();
  group.add(sleeve, knuckles);
  const chair = backStool();
  const stream = new T.Mesh(
    new T.CylinderGeometry(0.0032, 0.0047, 1, 9),
    new T.MeshBasicMaterial({ color: 0xffcc72, opacity: 0.8, transparent: true }),
  );
  group.add(potBody, sticks, third, lin, player, chair, stream, arm, grab);
  const normal = bill();
  const paid = bill(true);
  const slip = plane(normal, -0.152, 0.006, -0.233, 0.144, 0.184, half + 0.28, 0, -half, group);
  ownResources(slip, normal.map!, paid.map!);
  const end = vec(0, 0, 0);
  const up = vec(0, 1, 0);
  const delta = vec(0, 0, 0);
  const tip = vec(0, 0, 0);
  return (p?: Play) => {
    const w = p?.walk;
    const seated = !!w?.sitDown;
    const tea = w?.tea;
    const turn = seated && tea ? tea.turned : 0;
    const finished = !!w?.story.tea && !turn;
    const drink = seated && tea ? tea.poured : 0;
    group.rotation.y = (w?.seatSide ?? 1) > 0 ? 0 : pi;
    const fright = seated && tea ? tea.threat : 0;
    visitors(fright, p?.clock ?? 0);
    const lift = ramp((drink - 0.51) * 2.2) * (1 - ramp((drink - 2.15) * 2.6));
    const tilt = ramp((drink - 0.72) * 3.46) * (1 - ramp((drink - 1.93) * 4.5));
    const armOn = ramp(drink * 1.95) * (1 - ramp((drink - 2.56) * 2.2));
    potBody.rotation.z = 0.783 * tilt;
    potBody.position.set(0.304 - 0.074 * lift, 0.002 + 0.205 * lift, 0.276);
    arm.visible = armOn > 0;
    if (arm.visible) {
      arm.position.set(0.15, 0.095, 0).applyQuaternion(potBody.quaternion).add(potBody.position);
      arm.position.x += 0.82 * (1 - armOn);
      arm.position.y -= 0.106 * (1 - armOn);
      arm.rotation.z = -0.085 * tilt;
      arm.rotation.y = -0.16 * (1 - armOn);
    }
    lin.position.set(-0.247 + 0.257 * lift, 0.002, 0.276);
    player.position.set(0.415, 0.002, -0.273);
    potShade.position.set(potBody.position.x, 0.0017, potBody.position.z);
    potShade.material.opacity = 0.97 - 0.84 * lift;
    potShade.scale.setScalar(1 + 0.49 * lift);
    teaShade.position.set(lin.position.x, 0.0018, lin.position.z);
    const filled = ramp((drink - 1.06) / 0.932);
    empty.visible = finished || filled > 0;
    empty.position.y = finished ? 0.073 : 0.028 + 0.044 * filled;
    empty.scale.setScalar(finished ? 1 : 0.74 + 0.26 * filled);
    stream.visible = tilt > 0.52;
    if (stream.visible) {
      tip.set(-0.173, 0.157, 0).applyQuaternion(potBody.quaternion).add(potBody.position);
      end.set(lin.position.x, empty.position.y + 0.004, 0.276);
      stream.position.copy(tip).lerp(end, 0.5);
      delta.copy(tip).sub(end);
      stream.scale.y = delta.length();
      stream.quaternion.setFromUnitVectors(up, delta.normalize());
    }
    const knocked = finished ? 1 : ramp((turn - 0.31) * 1.94);
    const knockWave = seated && tea ? tea.echoed : 0;
    const rattle = Math.max(0, ...[0.37, 0.68, 1.01].map((at) => 1 - 12 * Math.abs(at - knockWave)));
    const approaching = fright * (1 - knocked);
    third.position.set(
      0.071 + 0.068 * approaching,
      0.002 + 0.09 * knocked + 0.132 * Math.sin(pi * knocked) + 0.024 * rattle,
      -0.423 + 0.089 * approaching,
    );
    thirdShade.position.set(third.position.x, 0.0017, third.position.z);
    thirdShade.material.opacity = 0.97 - 0.84 * Math.sin(pi * knocked);
    thirdShade.scale.setScalar(1 + 0.34 * knocked);
    third.rotation.z = knocked * pi + rattle * 0.16 + 0.046 * Math.sin(knockWave * 28) * approaching;
    sticks.position.set(0.025 * fright, 0.017 * rattle, 0.034 * fright);
    sticks.rotation.y = -0.172 * approaching;
    dark.visible = approaching > 0.18;
    dark.position.y = 0.029 + 0.048 * approaching;
    chair.position.set(0.005, -0.798, -1.318 + 0.478 * fright);
    chair.rotation.y = -0.25 + 0.324 * fright;
    chair.visible = fright > 0.01;
    grab.visible = turn > 0 && turn < 1.25;
    if (grab.visible) {
      const reaching = ramp(turn * 3.19) * (1 - ramp((turn - 0.823) * 2.72));
      grab.position.copy(third.position);
      grab.position.x += 0.067 + 0.81 * (1 - reaching);
      grab.position.y += 0.046 - 0.082 * knocked + 0.09 * (1 - reaching);
      grab.rotation.set(pi * 0.5 * knocked, 0.065, 0.034);
    }
    const tapAge = tea?.touch ?? 0;
    const handUp = seated && !!tea && tea.turned > 1.07 && tea.together < 1.82;
    knuckles.visible = !!handUp;
    if (knuckles.visible && tea) {
      const bring = ramp((tea.turned - 1.07) * 2.38) * (1 - ramp((tea.together - 1.24) * 1.95));
      const strike = tapAge ? Math.max(0, 1 - 4.1 * tapAge) : 0;
      knuckles.position.set(
        0.217 + 0.637 * (1 - bring),
        0.038 - 0.034 * strike + 0.18 * (1 - bring),
        -0.301 - 0.039 * (1 - bring),
      );
      knuckles.rotation.z = 0.056 + 0.17 * strike;
      knuckles.rotation.y = 0.034;
    }
    sleeve.visible = grab.visible || arm.visible || knuckles.visible;
    if (sleeve.visible) {
      const active = knuckles.visible ? knuckles : grab.visible ? grab : arm;
      tip
        .set(knuckles.visible ? 0.149 : 0.107, knuckles.visible ? 0.072 : -0.006, 0)
        .applyQuaternion(active.quaternion)
        .add(active.position);
      end.set(1.084, 0.156, grab.visible || knuckles.visible ? -0.237 : 0.228);
      sleeve.position.copy(tip).lerp(end, 0.5);
      delta.copy(tip).sub(end);
      sleeve.scale.y = delta.length();
      sleeve.quaternion.setFromUnitVectors(up, delta.normalize());
    }
    slip.material = w?.story.supper && fright < 0.5 ? paid : normal;
    if (fright > 0) realtime[5].set(10.37, -2.6, 39.34 - (w?.seatSide || 1) * 0.38, 1.88 * fright + 0.83 * rattle);
  };
}
