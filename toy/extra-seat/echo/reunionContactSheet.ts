import * as T from "three";
import { box, glow, paint, pool, scene, tube } from "./art";
import { bronze, coal, cord, ellipse, spindle, turned } from "./reunionCraft";
import { print as galleryPrint } from "./datePrints";

// Zhou works in design and spends his free nights with the screening
// group. The prints over his desk recur, enlarged, at the last café.
function contactSheet() {
  const map = paint(448, 368, c => {
    for (const [i, subject] of [0, 2, 1, 1].entries()) {
      const x = (i % 2) * 224;
      const y = Math.floor(i / 2) * 184;
      const image = galleryPrint(i === 3 ? 2 : 0, subject, true);
      c.fillStyle = "#ddccb0";
      c.fillRect(x, y, 224, 184);
      if (subject === 1) c.drawImage(image.image, 42, 57, 113, 85, x + 10, y + 9, 204, 149);
      else c.drawImage(image.image, x + 10, y + 9, 204, 149);
      image.dispose();
      c.fillStyle = "#634931";
      c.font = "11px KaiTi,serif";
      c.fillText(["江边", "下班", "靠窗", "靠窗"][i], x + 164, y + 175);
    }
  });
  const positions: number[] = [];
  const coords: number[] = [];
  const indices: number[] = [];
  const lineY = (u: number) => 2.181 + 0.048 * (u + 0.193) ** 2;
  for (let j = 0; j < 3; j++) {
    const u = [0.385, 1.638, 1.048][j];
    const y = lineY(u);
    const angle = [0.072, 0.128, -0.112][j];
    for (const sy of [1, -1]) {
      for (const sx of [-1, 1]) {
        const dx = sx * 0.19;
        const dy = (sy - 1) * 0.153 + 0.011;
        positions.push(
          100 + u + Math.cos(angle) * dx - Math.sin(angle) * dy,
          y + Math.sin(angle) * dx + Math.cos(angle) * dy,
          -3.493 + (1 - sy) * 0.008,
        );
        coords.push((j % 2) * 0.5 + (sx === 1 ? 0.494 : 0.006), 1 - Math.floor(j / 2) * 0.5 - (sy === 1 ? 0.007 : 0.493));
      }
    }
    const first = 4 * j;
    indices.push(first, first + 2, first + 1, first + 1, first + 2, first + 3);
    box(100 + u, y + 0.012, -3.479, 0.028, 0.078, 0.027, 0xb5814c, 2, 0, 0, angle);
    box(100 + u, y + 0.015, -3.463, 0.028, 0.011, 0.006, bronze);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const uv = new T.Float32BufferAttribute(coords, 2);
  geometry.setAttribute("uv", uv);
  geometry.setIndex(indices);
  const m = new T.MeshBasicMaterial({ map, color: 0xcfbfa8, side: T.DoubleSide });
  const panel = new T.Mesh(geometry, m);
  scene.add(panel);
  let paired = false;
  return (second: boolean) => {
    if (paired === second) return;
    paired = second;
    // Only the cups change. It is a first hint that the room has changed,
    // not an inventory object. Loading either morning gives the same view.
    for (let j = 8; j < 12; j++) uv.setX(j, coords[j * 2] + (second ? 0.5 : 0));
    uv.needsUpdate = true;
  };
}

export function dryingPrints() {
  const update = contactSheet();
  const line = [];
  for (let i = 0; i <= 12; i++) {
    const u = -2.102 + (i * 4.204) / 12;
    const y = 2.181 + 0.048 * (u + 0.193) ** 2;
    const z = -3.49 - 0.141 * (u / 2.102) ** 8;
    line.push([100 + u, y, z]);
    if (i % 2 && i < 6) {
      tube(100 + u, y, z, 100 + u, y - 0.056, z, 0.007, coal);
      ellipse(100 + u, y - 0.071, z, 0.048, 0.063, 0.048, 0xffd68a, 0, 0, 0, 7);
      glow(100 + u, y - 0.07, z + 0.018, 0xffa244, 0.246, 0.257, 0.61);
    }
  }
  cord(0.005, 0x553e32, line, 25);
  pool(101.25, 2.229, -3.372, 0xffcb82, 0.46, 1.74);
  pool(99.69, 1.511, -3.411, 0x7dbfc5, 1.179, 3.51);
  windowCutting();
  return update;
}

function windowCutting() {
  const x = 99.61;
  const z = -3.557;
  turned(x, 0.809, z, [[0.03, 0], [0.077, 0.014], [0.094, 0.157], [0.098, 0.168], [0.093, 0.18], [0.081, 0.172], [0, 0.162]], 0xb7774d, 18);
  spindle(x, 0.981, z, 0.079, 0.006, 0x342d23, 15);
  for (let j = 0; j < 3; j++) {
    const s = 1 - j;
    const tip = 1.22 + 0.145 * (1 - Math.abs(s));
    const dx = 0.175 * s - 0.055;
    cord(0.006, 0x46774e, [[x, 0.97, z], [x + dx * 0.32, tip - 0.094, z + 0.024], [x + dx, tip, z + 0.073]], 6);
    for (let i = 0; i < 4; i++) {
      const f = 0.33 + i * 0.184;
      const d = i % 2 ? -1 : 1;
      ellipse(x + dx * f * f + d * 0.041, 1 + f * (tip - 0.971), z + f * 0.09, 0.071, 0.153, 0.019, i % 2 ? 0x435833 : 0x647a35, 0.29 * d, -0.42, -d * 0.897, 7);
    }
  }
  const vine = [[x, 1.05, z], [99.75, 0.991, -3.441], [99.83, 0.79, -3.418], [99.763, 0.437, -3.459]];
  cord(0.006, 0x466837, vine, 11);
  for (let i = 0; i < 7; i++) {
    const d = i % 2 ? -1 : 1;
    ellipse(99.778 + 0.052 * d + 0.035 * Math.sin(i * 0.6), 0.973 - 0.084 * i, -3.409, 0.083, 0.161, 0.024, d > 0 ? 0x697b37 : 0x44612f, d * 0.391, 0.29, d * 0.74, 7);
  }
}
