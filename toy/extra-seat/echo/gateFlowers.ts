import * as T from "three";
import { stationPull } from "./stationSteps";

// A single opaque mesh in the same coordinate frame as actors.ts's middle
// rail. A brass pull stands proud of the flowers for Lin's right hand.
export function gateFlowers() {
  type Pt = [number, number, number];
  const pos: number[] = [];
  const rgb: number[] = [];
  const ink = new T.Color();
  function tri(a: Pt, b: Pt, c: Pt, tint: number, shade = 1) {
    pos.push(...a, ...b, ...c);
    ink.setHex(tint);
    for (const s of [shade, 1, 1]) rgb.push(ink.r * s, ink.g * s, ink.b * s);
  }
  function quad(a: Pt, b: Pt, c: Pt, d: Pt, tint: number) {
    tri(a, b, c, tint);
    tri(a, c, d, tint);
  }
  function stroke(ax: number, ay: number, bx: number, by: number, w: number, z: number, tint: number) {
    const r = w / (2 * Math.hypot(ax - bx, ay - by));
    const dx = (by - ay) * r;
    const dy = (ax - bx) * r;
    quad([ax + dx, ay + dy, z], [ax - dx, ay - dy, z], [bx - dx, by - dy, z], [bx + dx, by + dy, z], tint);
  }
  // The original uprights are flat unlit boxes. A cool rolled edge and a
  // dark return catch the station light in the gap between the two flowers.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = (side * (2 * i + 1)) / 9;
      for (const edge of [-1, 1]) {
        const u = x + edge * 0.023;
        stroke(u, -1.06, u, 1.076, 0.006, 0.001, edge === side ? 0x354c49 : 0x869a90);
      }
    }
    const x = (side * 2) / 3;
    const y = -0.243;
    // Ribbon loops around the crossbar and tapers to two cut tails.
    for (const sign of [-1, 1]) {
      const u = x + sign * 0.034;
      stroke(u, 0.045, u, -0.079, 0.03, -0.004, 0x791c1e);
      stroke(u, 0.042, u, -0.074, 0.017, -0.005, 0xdd5030);
      stroke(u, 0.008, u, -0.014, 0.035, -0.006, 0xd9a553);
      const tip = x + sign * 0.091;
      const drop = y - 0.354 + 0.022 * sign;
      quad(
        [u - 0.028, y - 0.138, -0.002],
        [u + 0.028, y - 0.138, -0.002],
        [tip + 0.03, drop + 0.024, -0.01],
        [tip - 0.03, drop, -0.01],
        sign > 0 ? 0xbb2921 : 0x8c1d1a,
      );
      stroke(u, y - 0.17, tip, drop + 0.02, 0.006, -0.011, 0xf0ac56);
    }

    // Alternating fan folds and a thin gilt ring surround a paper centre.
    const center: Pt = [x, y, -0.011];
    const ring = (i: number, r: number, z: number): Pt => {
      const a = (Math.PI * i) / 16;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
    };
    for (let i = 0; i < 32; i++) {
      const fold = (j: number) => ring(j, j % 2 ? 0.188 : 0.209, j % 2 ? -0.003 : -0.017);
      const a = ring(i, 0.135, -0.011);
      const b = ring(i + 1, 0.135, -0.011);
      const c = ring(i, 0.142, -0.012);
      const d = ring(i + 1, 0.142, -0.012);
      tri(center, a, b, i < 16 ? 0xac271d : 0xa2241b, 0.72);
      quad(a, b, d, c, i < 16 ? 0xe9b768 : 0xca8146);
      quad(c, d, fold(i + 1), fold(i), [0x7d191b, 0xd63d2a, 0x97221b, 0xe0472c][i % 4]);
    }

    // Raised brass double happiness. Leave the eye line and the rails open.
    const gold = 0xffce78;
    for (const s of [-1, 1]) {
      const u = x + s * 0.049;
      const h = (v: number, w: number) => stroke(u - w / 2, y + v, u + w / 2, y + v, 0.011, -0.014, gold);
      h(0.082, 0.09);
      h(0.061, 0.077);
      stroke(u, y + 0.055, u, y + 0.099, 0.014, -0.0145, gold);
      for (const row of [0.031, -0.06]) {
        h(row + 0.014, 0.076);
        h(row - 0.014, 0.076);
        for (const sign of [-1, 1]) {
          const a = u + sign * 0.032;
          stroke(a, y + row - 0.014, a, y + row + 0.014, 0.012, -0.014, gold);
        }
      }
      for (const sign of [-1, 1]) {
        stroke(u + sign * 0.027, y + 0.011, u + sign * 0.015, y - 0.023, 0.012, -0.014, gold);
      }
    }
    stroke(x - 0.103, y - 0.023, x + 0.103, y - 0.023, 0.012, -0.015, gold);
  }
  // Cylindrical pull with worn upper faces, collar and dark mounting feet.
  // Keep all of it in the flowers' one draw, including during the lift.
  const grip = stationPull.x;
  const depth = stationPull.z - 44.955;
  const brass = [0xe3bd7e, 0xffe4a6, 0xb3884f, 0x623e21, 0x513425, 0x704523, 0x936134, 0xd6a05d];
  for (const side of [-1, 1]) {
    const x = grip + side * 0.163;
    const ring = (i: number, z: number, radius: number): Pt => {
      const a = (Math.PI * i) / 4;
      return [x + radius * Math.cos(a), radius * Math.sin(a), z];
    };
    for (let i = 0; i < 8; i++) {
      quad(ring(i, 0, 0.049), ring(i + 1, 0, 0.049), ring(i + 1, -0.025, 0.033), ring(i, -0.025, 0.033), brass[i]);
      quad(ring(i, -0.025, 0.033), ring(i + 1, -0.025, 0.033), ring(i + 1, depth, 0.019), ring(i, depth, 0.019), brass[i]);
    }
    const tube = (i: number, u: number, r: number): Pt => {
      const a = (Math.PI * i) / 4;
      return [grip + side * u, r * Math.sin(a), depth - r * Math.cos(a)];
    };
    for (let i = 0; i < 8; i++) {
      quad(tube(i, 0, 0.023), tube(i + 1, 0, 0.023), tube(i + 1, 0.147, 0.023), tube(i, 0.147, 0.023), brass[i]);
      quad(tube(i, 0.146, 0.03), tube(i + 1, 0.146, 0.03), tube(i + 1, 0.186, 0.03), tube(i, 0.186, 0.03), brass[(i + 1) % 8]);
      tri(tube(i, 0.186, 0.03), tube(i + 1, 0.186, 0.03), [grip + side * 0.186, 0, depth], 0x6c4325);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  const stamp = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  stamp.name = "棠下站 · 一双喜花";
  stamp.position.set(0, -2.41, 44.955);
  return stamp;
}
