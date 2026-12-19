import * as T from "three";
import { box, paint, pi, plane, scene } from "./art";
import { grain, gradient, haze, range, unlit } from "./reunionCraft";
import { furnishing } from "./reunionFurniture";

// Modify only the instance created for the late return to 203. Its clothes
// stay on their original hangers and the apartment still drives the sway.
export function dryShirt(mesh: T.Mesh) {
  const g = mesh.geometry;
  const m = mesh.material;
  if (
    !(g instanceof T.PlaneGeometry) ||
    !(m instanceof T.MeshStandardMaterial) ||
    m.side !== T.DoubleSide ||
    // The quilt shares the cloth material, but it is not on the rail.
    mesh.position.y < 2.2 ||
    Math.abs(mesh.position.z + 3.18) > 0.16
  ) {
    return;
  }
  const { widthSegments: n, heightSegments: h } = g.parameters;
  if (n < 12 || h < 8) return;
  const p = g.getAttribute("position");
  const w = Math.abs(p.getX(p.count - 1) - p.getX(p.count - 1 - n));
  const length = Math.abs(p.getY(p.count - 1 - Math.floor(n * 0.5)));
  for (let j = 0; j <= h; j++) {
    const v = j / h;
    const width =
      v < 0.13
        ? 0.471 + v * 5.39
        : v < 0.282
          ? 1.153 - 0.357 * (v - 0.13)
          : v < 0.358
            ? 1.102 - 3.69 * (v - 0.282)
            : 0.822 + 0.056 * Math.cos(v * 6.29);
    for (let i = 0; i <= n; i++) {
      const u = i / n - 0.5;
      const collar = 0.043 * Math.exp(-(u * u) * 43);
      const sag = collar * (1 - v) ** 7 + 0.087 * (2 * u) ** 2 * (1 - 0.83 * v);
      const hem = 0.011 * v * (Math.sin(17 * u) + 0.39 * Math.sin(43 * u));
      const fold =
        0.011 * Math.sin(22 * u + v * 1.317) +
        0.004 * Math.cos(31 * u - v * 3.19);
      const billow =
        0.011 * Math.sin(v * 8.86) + 0.007 * Math.cos(u * 7 + v * 0.51);
      p.setXYZ(
        j * (n + 1) + i,
        u * w * width,
        -v * length * 0.967 - sag + hem,
        fold + billow,
      );
    }
  }
  g.computeVertexNormals();
  const normals = g.getAttribute("normal");
  const unit = new T.Vector3();
  // Damp cotton scatters the neighbouring neon instead of reflecting
  // specular stripes off each little pleat.
  for (let i = 0; i < normals.count; i++) {
    unit.fromBufferAttribute(normals, i);
    unit.set(unit.x * 0.34, unit.y * 0.47, Math.max(0.64, unit.z)).normalize();
    normals.setXYZ(i, unit.x, unit.y, unit.z);
  }
  g.computeBoundingSphere();
  m.normalScale.setScalar(0.067);
  m.roughness = 0.864;
  const pale = mesh.position.x < -1.41;
  const blue = !pale && mesh.position.x < 0;
  m.emissive.setHex(pale ? 0x584238 : blue ? 0x162838 : 0x264544);
  m.map = paint(256, 384, (c, W, H) => {
    c.fillStyle = "#f6f6f6";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#31363a12";
    for (let y = 1; y < H; y += 3) c.fillRect(0, y, W, 0.8);
    if (blue) {
      c.fillStyle = "#e8e5dba1";
      c.fillRect(0, 107, W, 4);
      c.fillRect(0, 116, W, 2);
    }
    c.lineWidth = 2;
    c.strokeStyle = "#31313367";
    c.beginPath();
    c.moveTo(0, 94);
    c.lineTo(36, 103);
    c.moveTo(W, 94);
    c.lineTo(W - 36, 103);
    c.stroke();
    c.lineWidth = 5;
    c.strokeStyle = "#41414468";
    c.beginPath();
    c.ellipse(128, 2, 72, 37, 0, 0, pi);
    c.stroke();
    c.fillStyle = "#34353889";
    c.beginPath();
    c.ellipse(128, -3, 72, 39, 0, 0, pi);
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = "#4b464341";
    c.strokeRect(1, 373, 254, 6);
    if (pale) {
      c.fillStyle = "#a6a29769";
      c.fillRect(121, 34, 14, H - 39);
      c.fillStyle = "#f5f2eab5";
      c.fillRect(124, 34, 8, H - 39);
      c.strokeStyle = "#747269b0";
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(162, 116);
      c.lineTo(218, 116);
      c.lineTo(218, 166);
      c.lineTo(188, 174);
      c.lineTo(162, 166);
      c.closePath();
      c.stroke();
      for (let k = 0; k < 6; k++) {
        c.fillStyle = "#5456558a";
        c.beginPath();
        c.arc(128, 69 + k * 56, 3.8, 0, pi * 2);
        c.fill();
        c.fillStyle = "#e9e7df";
        c.beginPath();
        c.arc(127, 68 + k * 56, 2.7, 0, pi * 2);
        c.fill();
      }
    }
    grain(c, W, H, 7100, 0.07);
  });
  m.needsUpdate = true;
}

function figure() {
  const k = furnishing(0.72);
  const coat = 0x482f2e;
  const hair = 0x181719;
  const skin = 0x705149;
  const blouse = new T.LatheGeometry(
    [
      [0, 0.839],
      [0.291, 0.84],
      [0.264, 1.167],
      [0.274, 1.378],
      [0.287, 1.502],
      [0.242, 1.604],
      [0.139, 1.669],
      [0, 1.693],
    ].map(([r, h]) => new T.Vector2(r, h)),
    22,
  );
  blouse.scale(1, 1, 0.496);
  k.add(blouse, coat, 0.017);
  k.shape(0, 1.714, 0, 0.133, 0.269, 0.14, skin);
  k.shape(-0.011, 1.919, 0.007, 0.267, 0.366, 0.251, skin, 0, 0, 0.094, 17);
  k.shape(-0.013, 1.965, -0.037, 0.301, 0.371, 0.271, hair, 0, 0, 0.11, 17);
  k.shape(0.027, 2.033, 0.038, 0.236, 0.142, 0.211, hair, 0.19, 0, 0.292, 15);
  k.shape(
    -0.084,
    2.024,
    0.011,
    0.176,
    0.19,
    0.227,
    hair,
    0.074,
    0.22,
    0.341,
    13,
  );
  k.shape(-0.011, 1.896, 0.132, 0.031, 0.066, 0.026, skin, 0.072);
  k.filament(
    [
      [-0.041, 1.857, 0.119],
      [-0.007, 1.853, 0.127],
      [0.028, 1.856, 0.121],
    ],
    0.004,
    hair,
    5,
  );
  for (const s of [-1, 1]) {
    const ex = -0.01 + s * 0.052;
    k.shape(
      ex,
      1.929 + s * 0.004,
      0.121,
      0.056,
      0.027,
      0.017,
      0x251817,
      0,
      0,
      0.1,
      10,
    );
    k.shape(
      ex - 0.001,
      1.929 + s * 0.004,
      0.131,
      0.013,
      0.009,
      0.006,
      0xfbe5b3,
      0,
      0,
      0.08,
      7,
    );
    k.shape(
      s * 0.119,
      1.862,
      -0.011,
      0.096,
      0.332,
      0.203,
      hair,
      0,
      0,
      s * 0.08,
      12,
    );
    for (let i = 0; i < 12; i++) {
      const v = i / 11;
      k.filament(
        [
          [-0.017 + s * (0.014 + 0.042 * v), 2.075, 0.069],
          [-0.017 + s * (0.079 + 0.057 * v), 1.977, 0.115 - 0.038 * v],
          [-0.009 + s * (0.08 + 0.074 * v), 1.872, 0.118 - 0.067 * v],
          [s * (0.099 + 0.077 * v), 1.729, 0.104 - 0.106 * v],
          [
            s * (0.129 + 0.062 * v),
            1.568 + 0.087 * Math.cos(i * 2.39),
            0.098 - 0.117 * v,
          ],
        ],
        0.003 + 0.006 * v,
        hair,
        9,
      );
    }
    k.filament(
      [
        [s * 0.133, 1.647, 0.035],
        [s * 0.114, 1.578, 0.107],
        [s * 0.063, 1.537, 0.134],
        [0, 1.493, 0.145],
      ],
      0.023,
      0x702b25,
      7,
    );
  }
  k.filament(
    [
      [0.187, 1.549, 0],
      [0.265, 1.422, 0.014],
      [0.303, 1.203, 0.025],
      [0.295, 0.982, 0.114],
    ],
    0.067,
    coat,
    11,
  );
  k.filament(
    [
      [-0.195, 1.521, 0],
      [-0.266, 1.421, 0.037],
      [-0.341, 1.227, 0.091],
      [-0.384, 1.309, 0.152],
      [-0.376, 1.535, 0.183],
    ],
    0.068,
    coat,
    13,
  );
  k.shape(-0.38, 1.599, 0.186, 0.102, 0.163, 0.052, skin, 0, 0, 0.092, 13);
  for (let i = 0; i < 4; i++) {
    const x = -0.379 + (i - 1.5) * 0.025;
    k.filament(
      [
        [x, 1.639, 0.186],
        [x + 0.002, 1.704, 0.189],
        [x + (i - 1.5) * 0.016, 1.765 - 0.013 * (i - 2) ** 2, 0.186],
      ],
      0.01,
      skin,
      4,
    );
  }
  k.filament(
    [
      [-0.354, 1.582, 0.186],
      [-0.314, 1.622, 0.186],
      [-0.296, 1.668, 0.187],
    ],
    0.014,
    skin,
    5,
  );
  for (let j = 0; j < 5; j++) {
    k.shape(
      0.007,
      1.447 - j * 0.115,
      0.139,
      0.022,
      0.022,
      0.013,
      0xb39772,
      0,
      0,
      0,
      6,
    );
  }
  const phantom = new T.Mesh(
    k.finish(),
    new T.MeshBasicMaterial({ vertexColors: true, color: 0x807175 }),
  );
  phantom.position.set(-0.268, 0, -6.011);
  phantom.name = "对楼 · 贴窗";
  phantom.visible = false;
  scene.add(phantom);
  return phantom;
}

function neighbours() {
  for (const q of [-1, 1]) {
    const outside = unlit(256, 256, (c, w, h) => {
      gradient(
        c,
        0,
        0,
        w,
        h,
        q > 0
          ? ["#295962", "#90beba", "#4d868b", "#19353d"]
          : ["#58372b", "#be8650", "#d6a365", "#44352c"],
        true,
      );
      c.fillStyle = q > 0 ? "#19363f" : "#543322";
      c.fillRect(0, 168, w, 89);
      c.fillRect(17, 78, 225, 5);
      for (let j = 0; j < 6; j++) {
        c.fillStyle = q > 0 ? "#49797a" : "#8d653f";
        c.fillRect(23 + j * 31, 46, 21, 32);
        c.fillStyle = q > 0 ? "#243d46" : "#473525";
        c.fillRect(22 + j * 31, 45, 23, 5);
      }
      c.fillStyle = "#162632";
      c.fillRect(12, 17, 224, 3);
      for (let j = 0; j < 3; j++) {
        const x = 42 + j * 59;
        c.fillRect(x, 19, 3, 19);
        c.beginPath();
        c.moveTo(x, 31);
        c.lineTo(x - 26, 52);
        c.lineTo(x - 29, 91);
        c.lineTo(x - 21, 83);
        c.lineTo(x - 15, 136 + j * 8);
        c.lineTo(x + 18, 139 + j * 8);
        c.lineTo(x + 19, 82);
        c.lineTo(x + 25, 96);
        c.lineTo(x + 29, 58);
        c.closePath();
        c.fillStyle = q > 0 ? "#2a4852" : "#5d4132";
        c.fill();
      }
      for (let i = 0; i < 16; i++) {
        const u = i * 7 + (q > 0 ? 147 : 0);
        c.fillStyle = i % 2 ? "#ddddce26" : "#00000034";
        c.fillRect(u, 0, 8, h);
      }
      haze(c, 85, 36, 134, q > 0 ? "#9be5dc89" : "#f2ba7096");
      grain(c, w, h, 3600, 0.092);
    });
    plane(outside, -0.48 + q * 2.55, 1.68, -6.214, 1.578, 1.631);
  }
}
export function oppositeWindow() {
  neighbours();
  const frame = 0x253938;
  for (const q of [-1, 1]) {
    box(-0.48 + q * 0.773, 1.675, -5.784, 0.037, 1.68, 0.073, frame);
    box(-0.48, 1.675 + q * 0.823, -5.784, 1.593, 0.043, 0.071, frame);
  }
  const glass = unlit(
    176,
    192,
    (c, w, h) => {
      c.fillStyle = "#5397b612";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 151; i++) {
        c.fillStyle = "#a2d5d61d";
        c.fillRect(range(0, w), range(0, h), 1, range(1, 7));
      }
    },
    true,
  );
  plane(glass, -0.48, 1.675, -5.78, 1.527, 1.647);
  const watcher = figure();
  return (clock: number, haunted: boolean) => {
    watcher.visible = haunted;
    if (!haunted) return;
    watcher.position.y = 0.006 * Math.cos(clock * 2.713);
    watcher.rotation.y = 0.033 * Math.sin(clock * 1.344);
  };
}
